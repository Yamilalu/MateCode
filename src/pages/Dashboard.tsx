
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../services/authService";
import { useAuth } from "../contexts/AuthContext";
import {
    createTask,
    getUserTasks,
    updateTask,
    deleteTask,
} from "../services/taskService";

interface Task {
    id: string;
    userId: string;
    title: string;
    description: string;
    completed: boolean;
    createdAt: Date;
}

export default function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");

    const sendTaskSummary = async () => {
        if (!user) return;

        try {
            setError("");

            const token = await user.getIdToken();

            const pendingTasks = tasks.filter((task) => !task.completed);

            const message = pendingTasks.length === 0
                ? "¡Felicitaciones! No tenés tareas pendientes."
                : `Tus tareas pendientes:\n\n${pendingTasks
                    .map((task, index) => `${index + 1}. ${task.title} - ${task.description}`)
                    .join("\n")}`;

            const response = await fetch("/api/send-email", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    subject: "Resumen de tus tareas - MateCode",
                    message,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "No se pudo enviar el correo.");
            }

            alert("¡Resumen enviado a tu correo!");
        } catch (error) {
            console.error("Error al enviar resumen:", error);
            setError(
                error instanceof Error
                    ? error.message
                    : "No se pudo enviar el resumen."
            );
        }
    };
    useEffect(() => {
        const loadTasks = async () => {
            if (!user) return;

            try {
                const userTasks = await getUserTasks(user.uid);
                setTasks(userTasks as Task[]);
            } catch {
                setError("No se pudieron cargar las tareas.");
            } finally {
                setLoading(false);
            }
        };

        loadTasks();
    }, [user]);

    const handleCreateTask = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!user) return;

        try {
            setError("");

            await createTask({
                userId: user.uid,
                title,
                description,
            });

            const updatedTasks = await getUserTasks(user.uid);
            setTasks(updatedTasks as Task[]);

            setTitle("");
            setDescription("");

        } catch (error) {
            console.error("Error al cargar tareas:", error);

            setError(
                error instanceof Error
                    ? error.message
                    : "Error desconocido"
            );
        }
    };

    const handleToggleTask = async (task: Task) => {
        try {
            await updateTask(task.id, {
                completed: !task.completed,
            });

            if (!user) return;

            const updatedTasks = await getUserTasks(user.uid);
            setTasks(updatedTasks as Task[]);
        } catch {
            setError("No se pudo actualizar la tarea.");
        }
    };

    const handleStartEdit = (task: Task) => {
        if (!user || task.userId !== user.uid) return;

        setError("");
        setEditingTaskId(task.id);
        setEditTitle(task.title);
        setEditDescription(task.description);
    };

    const handleCancelEdit = () => {
        setEditingTaskId(null);
        setEditTitle("");
        setEditDescription("");
    };

    const handleUpdateTask = async (
        event: FormEvent<HTMLFormElement>,
        task: Task
    ) => {
        event.preventDefault();

        if (!user || task.userId !== user.uid) return;

        const trimmedTitle = editTitle.trim();
        if (!trimmedTitle) {
            setError("El título no puede estar vacío.");
            return;
        }

        try {
            setError("");

            await updateTask(task.id, {
                title: trimmedTitle,
                description: editDescription,
            });

            const updatedTasks = await getUserTasks(user.uid);
            setTasks(updatedTasks as Task[]);

            handleCancelEdit();
        } catch {
            setError("No se pudo actualizar la tarea.");
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        try {
            if (!user) return;

            await deleteTask(taskId);

            if (editingTaskId === taskId) {
                handleCancelEdit();
            }

            const updatedTasks = await getUserTasks(user.uid);
            setTasks(updatedTasks as Task[]);
        } catch {
            setError("No se pudo eliminar la tarea.");
        }
    };

    const handleLogout = async () => {
        try {
            await logoutUser();
            navigate("/login");
        } catch {
            setError("No se pudo cerrar la sesión.");
        }
    };

    return (
        <main>
            <h1>Mis tareas</h1>

            <p>Bienvenido/a, {user?.displayName}</p>

            <button onClick={handleLogout}>Cerrar sesión</button>

            <button onClick={sendTaskSummary}>
                Enviar resumen a mi correo
            </button>

            <h2>Crear una tarea</h2>

            <form onSubmit={handleCreateTask}>
                <label htmlFor="title">Título</label>
                <input
                    id="title"
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    required
                />

                <label htmlFor="description">Descripción</label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                />

                <button type="submit">Agregar tarea</button>
            </form>

            {error && <p role="alert">{error}</p>}

            <h2>Mis tareas pendientes</h2>

            {loading ? (
                <p>Cargando tareas...</p>
            ) : tasks.length === 0 ? (
                <p>Todavía no tenés tareas.</p>
            ) : (
                <ul>
                    {tasks.map((task) => (
                        <li key={task.id}>
                            {editingTaskId === task.id ? (
                                <form onSubmit={(event) => handleUpdateTask(event, task)}>
                                    <label htmlFor={`edit-title-${task.id}`}>Título</label>
                                    <input
                                        id={`edit-title-${task.id}`}
                                        value={editTitle}
                                        onChange={(event) => setEditTitle(event.target.value)}
                                        required
                                    />

                                    <label htmlFor={`edit-description-${task.id}`}>Descripción</label>
                                    <textarea
                                        id={`edit-description-${task.id}`}
                                        value={editDescription}
                                        onChange={(event) => setEditDescription(event.target.value)}
                                    />

                                    <button type="submit">Guardar cambios</button>
                                    <button type="button" onClick={handleCancelEdit}>
                                        Cancelar
                                    </button>
                                </form>
                            ) : (
                                <>
                                    <strong>{task.title}</strong>
                                    <p>{task.description}</p>
                                    <span>
                                        {task.completed ? "Completada" : "Pendiente"}
                                    </span>

                                    <button onClick={() => handleToggleTask(task)}>
                                        {task.completed ? "Marcar como pendiente" : "Completar tarea"}
                                    </button>
                                    <button type="button" onClick={() => handleStartEdit(task)}>
                                        Editar
                                    </button>
                                    <button onClick={() => handleDeleteTask(task.id)}>
                                        Eliminar tarea
                                    </button>
                                </>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}
