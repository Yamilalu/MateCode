
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const getFirebaseAuth = () => {
    const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_BASE64;

    if (!encoded) {
        throw new Error("Falta configurar FIREBASE_SERVICE_ACCOUNT_BASE64.");
    }

    const serviceAccount = JSON.parse(
        Buffer.from(encoded, "base64").toString("utf8")
    );

    const app =
        getApps()[0] ||
        initializeApp({
            credential: cert({
                projectId: serviceAccount.project_id,
                clientEmail: serviceAccount.client_email,
                privateKey: serviceAccount.private_key,
            }),
        });

    return getAuth(app);
};

const ses = new SESClient({
    region: process.env.AWS_REGION || "us-east-2",
});

export default async function handler(
    req: VercelRequest,
    res: VercelResponse
) {
    if (req.method !== "POST") {
        return res.status(405).json({
            message: "Método no permitido",
        });
    }

    try {
        const authHeader = req.headers.authorization;

        if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "No estás autorizado.",
            });
        }

        const token = authHeader.slice(7);
        const decodedToken = await getFirebaseAuth().verifyIdToken(token);

        if (!decodedToken.email) {
            return res.status(401).json({
                message: "La cuenta no tiene un correo electrónico.",
            });
        }

        const { subject, message } = req.body ?? {};

        if (
            typeof subject !== "string" ||
            !subject.trim() ||
            typeof message !== "string" ||
            !message.trim()
        ) {
            return res.status(400).json({
                message: "Faltan datos para enviar el correo.",
            });
        }

        const fromEmail = process.env.SES_FROM_EMAIL;

        if (!fromEmail) {
            throw new Error("Falta configurar el correo remitente.");
        }

        const command = new SendEmailCommand({
            Source: fromEmail,
            Destination: {
                ToAddresses: [decodedToken.email],
            },
            Message: {
                Subject: {
                    Data: subject,
                    Charset: "UTF-8",
                },
                Body: {
                    Text: {
                        Data: message,
                        Charset: "UTF-8",
                    },
                },
            },
        });

        await ses.send(command);

        return res.status(200).json({
            message: "Correo enviado correctamente.",
        });
    } catch (error) {
        console.error("Error al enviar correo:", error);

        return res.status(500).json({
            message: "No se pudo enviar el correo.",
        });
    }
}
