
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
import {
    BookIcon,
    CheckSealIcon,
    EnvelopeIcon,
    MagicDivider,
    QuillIcon,
    SparkleIcon,
    TrashIcon,
} from "../components/MagicIcons";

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
        if (!user || task.userId !== user.uid || task.completed) return;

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

        if (!user || task.userId !== user.uid || task.completed) return;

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

    const pendingCount = tasks.filter((task) => !task.completed).length;
    const completedCount = tasks.length - pendingCount;

    return (
        <main className="dashboard-page">
            <header className="dashboard-header">
                <div className="dashboard-brand-group">
                    <span className="brand-emblem">
                        <BookIcon size={23} />
                    </span>
                    <div className="dashboard-title-wrap">
                        <span className="dashboard-kicker">MateCode · Espacio Personal</span>
                        <h1 className="dashboard-title">Mis tareas</h1>
                        <p className="dashboard-welcome">
                            Bienvenido/a, <strong>{user?.displayName}</strong>
                        </p>
                    </div>
                </div>

                <div className="dashboard-actions">
                    <button
                        className="btn btn-rose"
                        type="button"
                        onClick={sendTaskSummary}
                    >
                        <EnvelopeIcon size={16} />
                        Enviar resumen a mi correo
                    </button>

                    <button
                        className="btn btn-outline"
                        type="button"
                        onClick={handleLogout}
                    >
                        Cerrar sesión
                    </button>
                </div>
            </header>

            {error && (
                <p className="soft-alert" role="alert">
                    {error}
                </p>
            )}

            <div className="dashboard-grid">
                <section className="surface-card composer-card">
                    <span className="eyebrow-tag">
                        <SparkleIcon size={12} />
                        Nueva nota
                    </span>
                    <h2 className="section-heading">
                        <QuillIcon size={18} />
                        Crear una tarea
                    </h2>
                    <p className="section-subtitle">
                        Organizá tus pendientes de forma clara y simple.
                    </p>

                    <MagicDivider />

                    <form className="clean-form" onSubmit={handleCreateTask}>
                        <div className="form-field">
                            <label htmlFor="title">Título</label>
                            <input
                                id="title"
                                placeholder="Ej: Revisar presentación del proyecto..."
                                value={title}
                                onChange={(event) => setTitle(event.target.value)}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="description">Descripción</label>
                            <textarea
                                id="description"
                                placeholder="Detalles, notas o pasos a seguir..."
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                            />
                        </div>

                        <button className="btn btn-primary" type="submit">
                            <QuillIcon size={16} />
                            Agregar tarea
                        </button>
                    </form>
                </section>

                <section className="tasks-section">
                    <div className="tasks-section-header">
                        <h2 className="tasks-section-title">
                            <SparkleIcon size={18} />
                            Mis tareas pendientes
                        </h2>

                        {!loading && tasks.length > 0 && (
                            <div className="tasks-stats">
                                <span className="stat-pill">
                                    {pendingCount} {pendingCount === 1 ? "pendiente" : "pendientes"}
                                </span>
                                <span className="stat-pill stat-pill--done">
                                    {completedCount} {completedCount === 1 ? "completada" : "completadas"}
                                </span>
                            </div>
                        )}
                    </div>

                    {loading ? (
                        <div className="surface-card empty-state-card">
                            <span className="brand-emblem">
                                <SparkleIcon size={20} />
                            </span>
                            <p>Cargando tareas...</p>
                        </div>
                    ) : tasks.length === 0 ? (
                        <div className="surface-card empty-state-card">
                            <span className="brand-emblem">
                                <BookIcon size={22} />
                            </span>
                            <h3>Tu lista está despejada</h3>
                            <p>Todavía no tenés tareas.</p>
                        </div>
                    ) : (
                        <ul className="task-list">
                            {tasks.map((task) => {
                                const isEditing = editingTaskId === task.id && !task.completed;
                                const cardClass = [
                                    "surface-card",
                                    "task-card",
                                    task.completed ? "task-card--completed" : "",
                                    isEditing ? "task-card--editing" : "",
                                ]
                                    .filter(Boolean)
                                    .join(" ");

                                return (
                                    <li key={task.id} className={cardClass}>
                                        {isEditing ? (
                                            <form
                                                className="clean-form"
                                                onSubmit={(event) => handleUpdateTask(event, task)}
                                            >
                                                <div className="task-edit-header">
                                                    <QuillIcon size={15} />
                                                    <span>Editando tarea</span>
                                                </div>

                                                <div className="form-field">
                                                    <label htmlFor={`edit-title-${task.id}`}>
                                                        Título
                                                    </label>
                                                    <input
                                                        id={`edit-title-${task.id}`}
                                                        value={editTitle}
                                                        onChange={(event) =>
                                                            setEditTitle(event.target.value)
                                                        }
                                                        required
                                                    />
                                                </div>

                                                <div className="form-field">
                                                    <label htmlFor={`edit-description-${task.id}`}>
                                                        Descripción
                                                    </label>
                                                    <textarea
                                                        id={`edit-description-${task.id}`}
                                                        value={editDescription}
                                                        onChange={(event) =>
                                                            setEditDescription(event.target.value)
                                                        }
                                                    />
                                                </div>

                                                <div className="task-edit-actions">
                                                    <button
                                                        className="btn btn-primary btn-sm"
                                                        type="submit"
                                                    >
                                                        <CheckSealIcon size={15} />
                                                        Guardar cambios
                                                    </button>
                                                    <button
                                                        className="btn btn-outline btn-sm"
                                                        type="button"
                                                        onClick={handleCancelEdit}
                                                    >
                                                        Cancelar
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <>
                                                <div className="task-card-top">
                                                    <strong className="task-card-title">
                                                        {task.title}
                                                    </strong>
                                                    <span
                                                        className={`task-badge ${
                                                            task.completed
                                                                ? "task-badge--completed"
                                                                : "task-badge--pending"
                                                        }`}
                                                    >
                                                        <SparkleIcon size={11} />
                                                        {task.completed ? "Completada" : "Pendiente"}
                                                    </span>
                                                </div>

                                                {task.description && (
                                                    <p className="task-card-description">
                                                        {task.description}
                                                    </p>
                                                )}

                                                <div className="task-card-actions">
                                                    <button
                                                        className="btn btn-sky btn-sm"
                                                        type="button"
                                                        onClick={() => handleToggleTask(task)}
                                                    >
                                                        <CheckSealIcon size={15} />
                                                        {task.completed
                                                            ? "Marcar como pendiente"
                                                            : "Completar tarea"}
                                                    </button>
                                                    {!task.completed && (
                                                        <button
                                                            className="btn btn-rose btn-sm"
                                                            type="button"
                                                            onClick={() => handleStartEdit(task)}
                                                        >
                                                            <QuillIcon size={15} />
                                                            Editar
                                                        </button>
                                                    )}
                                                    <button
                                                        className="btn btn-danger-soft btn-sm"
                                                        type="button"
                                                        onClick={() => handleDeleteTask(task.id)}
                                                    >
                                                        <TrashIcon size={15} />
                                                        Eliminar tarea
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    );
}
