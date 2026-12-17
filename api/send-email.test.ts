
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { VercelRequest, VercelResponse } from "@vercel/node";

const {
    send,
    verifyIdToken,
    getApps,
    initializeApp,
    cert,
    getAuth,
} = vi.hoisted(() => ({
    send: vi.fn(),
    verifyIdToken: vi.fn(),
    getApps: vi.fn(),
    initializeApp: vi.fn(),
    cert: vi.fn(),
    getAuth: vi.fn(),
}));

vi.mock("@aws-sdk/client-ses", () => ({
    SESClient: class {
        send = send;
    },
    SendEmailCommand: class {
        input: unknown;

        constructor(input: unknown) {
            this.input = input;
        }
    },
}));

vi.mock("firebase-admin/app", () => ({
    cert,
    getApps,
    initializeApp,
}));

vi.mock("firebase-admin/auth", () => ({
    getAuth,
}));

import handler from "./send-email";

describe("api/send-email", () => {
    const validToken = "token-valido";

    const createRequest = (
        overrides: Partial<VercelRequest> = {}
    ) =>
        ({
            method: "POST",
            headers: {
                authorization: `Bearer ${validToken}`,
            },
            body: {
                subject: "Resumen de tareas",
                message: "Este es tu resumen.",
            },
            ...overrides,
        }) as VercelRequest;

    const createResponse = () => {
        const res = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        };

        return res as unknown as VercelResponse & {
            status: ReturnType<typeof vi.fn>;
            json: ReturnType<typeof vi.fn>;
        };
    };

    beforeEach(() => {
        vi.clearAllMocks();

        process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 = Buffer.from(
            JSON.stringify({
                project_id: "matecode-test",
                client_email: "test@matecode.com",
                private_key: "private-key-test",
            })
        ).toString("base64");

        process.env.SES_FROM_EMAIL = "noreply@matecode.com";
        process.env.AWS_REGION = "us-east-2";

        getApps.mockReturnValue([]);
        initializeApp.mockReturnValue({});
        getAuth.mockReturnValue({ verifyIdToken });

        verifyIdToken.mockResolvedValue({
            email: "usuario@matecode.com",
        });

        send.mockResolvedValue({});
    });

    it("rechaza métodos distintos de POST", async () => {
        const req = createRequest({ method: "GET" });
        const res = createResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(405);
        expect(res.json).toHaveBeenCalledWith({
            message: "Método no permitido",
        });
    });

    it("rechaza solicitudes sin token", async () => {
        const req = createRequest({
            headers: {},
        });
        const res = createResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
    });

    it("rechaza tokens inválidos", async () => {
        verifyIdToken.mockRejectedValue(new Error("Token inválido"));

        const req = createRequest();
        const res = createResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });

    it("rechaza cuentas sin correo electrónico", async () => {
        verifyIdToken.mockResolvedValue({});

        const req = createRequest();
        const res = createResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({
            message: "La cuenta no tiene un correo electrónico.",
        });
    });

    it("rechaza solicitudes sin asunto o mensaje", async () => {
        const req = createRequest({
            body: {
                subject: "",
                message: "Contenido del correo",
            },
        });
        const res = createResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    it("rechaza el envío si falta el correo remitente", async () => {
        delete process.env.SES_FROM_EMAIL;

        const req = createRequest();
        const res = createResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(send).not.toHaveBeenCalled();
    });

    it("envía el correo correctamente", async () => {
        const req = createRequest();
        const res = createResponse();

        await handler(req, res);

        expect(send).toHaveBeenCalledTimes(1);
        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
            message: "Correo enviado correctamente.",
        });
    });

    it("devuelve un error si falla el envío con AWS SES", async () => {
        send.mockRejectedValue(new Error("Error de AWS SES"));

        const req = createRequest();
        const res = createResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({
            message: "No se pudo enviar el correo.",
        });
    });
});
