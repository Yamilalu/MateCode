import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Dashboard from "./Dashboard";
import { useAuth } from "../contexts/AuthContext";
import {
    createTask,
    subscribeToUserTasks,
    updateTask,
    deleteTask,
} from "../services/taskService";

vi.mock("../contexts/AuthContext", () => ({
    useAuth: vi.fn(),
}));

vi.mock("../services/authService", () => ({
    logoutUser: vi.fn(),
}));

vi.mock("../services/taskService", () => ({
    createTask: vi.fn(),
    subscribeToUserTasks: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);
const mockedSubscribe = vi.mocked(subscribeToUserTasks);
const mockedCreateTask = vi.mocked(createTask);
const mockedUpdateTask = vi.mocked(updateTask);
const mockedDeleteTask = vi.mocked(deleteTask);

const mockUser = {
    uid: "usuario-123",
    displayName: "Yamila",
    getIdToken: vi.fn(),
} as never;

const mockTask = {
    id: "tarea-123",
    userId: "usuario-123",
    title: "Estudiar React",
    description: "Repasar componentes",
    completed: false,
    createdAt: null,
};

describe("Dashboard", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mockedUseAuth.mockReturnValue({
            user: mockUser,
            loading: false,
        });
    });

    const renderDashboard = () =>
        render(
            <MemoryRouter>
                <Dashboard />
            </MemoryRouter>
        );

    it("muestra un mensaje mientras carga las tareas", () => {
        mockedSubscribe.mockReturnValue(vi.fn());

        renderDashboard();

        expect(screen.getByText("Cargando tareas...")).toBeInTheDocument();
    });

    it("muestra un mensaje cuando no hay tareas", () => {
        mockedSubscribe.mockImplementation((_uid, onTasksChange) => {
            onTasksChange([]);
            return vi.fn();
        });

        renderDashboard();

        expect(screen.getByText("Tu lista está despejada")).toBeInTheDocument();
        expect(screen.getByText("Todavía no tenés tareas.")).toBeInTheDocument();
    });

    it("muestra un error cuando falla la carga de tareas", () => {
        mockedSubscribe.mockImplementation((_uid, _onTasksChange, onError) => {
            onError(new Error("Error de prueba"));
            return vi.fn();
        });

        renderDashboard();

        expect(screen.getByRole("alert")).toHaveTextContent(
            "No se pudieron cargar las tareas."
        );
    });

    it("crea una tarea con los datos ingresados", async () => {
        const user = userEvent.setup();
        mockedSubscribe.mockImplementation((_uid, onTasksChange) => {
            onTasksChange([]);
            return vi.fn();
        });
        mockedCreateTask.mockResolvedValue("nueva-tarea");

        renderDashboard();

        await user.type(screen.getByLabelText("Título"), "Aprender TypeScript");
        await user.type(
            screen.getByLabelText("Descripción"),
            "Practicar interfaces"
        );

        await user.click(screen.getByRole("button", { name: /agregar tarea/i }));

        await waitFor(() => {
            expect(mockedCreateTask).toHaveBeenCalledWith({
                userId: "usuario-123",
                title: "Aprender TypeScript",
                description: "Practicar interfaces",
            });
        });
    });

    it("completa una tarea", async () => {
        const user = userEvent.setup();
        mockedSubscribe.mockImplementation((_uid, onTasksChange) => {
            onTasksChange([mockTask]);
            return vi.fn();
        });
        mockedUpdateTask.mockResolvedValue(undefined);

        renderDashboard();

        await user.click(
            screen.getByRole("button", { name: /completar tarea/i })
        );

        await waitFor(() => {
            expect(mockedUpdateTask).toHaveBeenCalledWith("tarea-123", {
                completed: true,
            });
        });
    });

    it("elimina una tarea", async () => {
        const user = userEvent.setup();
        mockedSubscribe.mockImplementation((_uid, onTasksChange) => {
            onTasksChange([mockTask]);
            return vi.fn();
        });
        mockedDeleteTask.mockResolvedValue(undefined);

        renderDashboard();

        await user.click(
            screen.getByRole("button", { name: /eliminar tarea/i })
        );

        await waitFor(() => {
            expect(mockedDeleteTask).toHaveBeenCalledWith("tarea-123");
        });
    });
});
