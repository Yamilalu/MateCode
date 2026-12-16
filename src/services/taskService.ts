
import {
    addDoc,
    collection,
    serverTimestamp,
    getDocs,
    query,
    where,
    orderBy,
    updateDoc,
    deleteDoc,
    doc,
} from "firebase/firestore";

import { db } from "./firebase";

interface NewTask {
    userId: string;
    title: string;
    description: string;
}

// Crear una tarea
export const createTask = async (task: NewTask) => {
    const docRef = await addDoc(collection(db, "tasks"), {
        ...task,
        completed: false,
        createdAt: serverTimestamp(),
    });

    return docRef.id;
};

// Obtener las tareas de un usuario
export const getUserTasks = async (userId: string) => {
    const tasksQuery = query(
        collection(db, "tasks"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(tasksQuery);

    return snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
    }));
};

// Editar una tarea
export const updateTask = async (
    taskId: string,
    changes: {
        title?: string;
        description?: string;
        completed?: boolean;
    }
) => {
    const taskRef = doc(db, "tasks", taskId);

    await updateDoc(taskRef, changes);
};

// Eliminar una tarea
export const deleteTask = async (taskId: string) => {
    const taskRef = doc(db, "tasks", taskId);

    await deleteDoc(taskRef);
};
