
import { describe, it, expect, vi, beforeEach } from 'vitest';

const {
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
    onSnapshot,
} = vi.hoisted(() => ({
    addDoc: vi.fn(),
    collection: vi.fn(),
    serverTimestamp: vi.fn(),
    getDocs: vi.fn(),
    query: vi.fn(),
    where: vi.fn(),
    orderBy: vi.fn(),
    updateDoc: vi.fn(),
    deleteDoc: vi.fn(),
    doc: vi.fn(),
    onSnapshot: vi.fn(),
}));

vi.mock('firebase/firestore', () => ({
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
    onSnapshot,
}));

vi.mock('./firebase', () => ({
    db: {},
}));

import {
    createTask,
    getUserTasks,
    subscribeToUserTasks,
    updateTask,
    deleteTask,
} from './taskService';

describe('taskService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('crea una tarea y devuelve su ID', async () => {
        addDoc.mockResolvedValue({ id: 'task-123' });

        const result = await createTask({
            userId: 'user-123',
            title: 'Estudiar React',
            description: 'Repasar componentes',
        });

        expect(result).toBe('task-123');
        expect(addDoc).toHaveBeenCalled();
    });

    it('obtiene las tareas de un usuario', async () => {
        getDocs.mockResolvedValue({
            docs: [
                {
                    id: 'task-1',
                    data: () => ({
                        title: 'Estudiar TypeScript',
                        userId: 'user-123',
                    }),
                },
            ],
        });

        const result = await getUserTasks('user-123');

        expect(result).toEqual([
            {
                id: 'task-1',
                title: 'Estudiar TypeScript',
                userId: 'user-123',
            },
        ]);

        expect(where).toHaveBeenCalledWith('userId', '==', 'user-123');
    });

    it('devuelve un arreglo vacío cuando no hay tareas', async () => {
        getDocs.mockResolvedValue({ docs: [] });

        const result = await getUserTasks('user-123');

        expect(result).toEqual([]);
    });

    it('propaga el error cuando falla la consulta de tareas', async () => {
        const error = new Error('Error de Firestore');
        getDocs.mockRejectedValue(error);

        await expect(getUserTasks('user-123')).rejects.toThrow(
            'Error de Firestore'
        );
    });

    it('actualiza una tarea', async () => {
        const changes = { title: 'Nuevo título' };

        await updateTask('task-123', changes);

        expect(doc).toHaveBeenCalled();
        expect(updateDoc).toHaveBeenCalledWith(
            doc.mock.results[0].value,
            changes
        );
    });

    it('propaga el error cuando falla la actualización', async () => {
        updateDoc.mockRejectedValue(new Error('No se pudo actualizar'));

        await expect(
            updateTask('task-123', { title: 'Nuevo título' })
        ).rejects.toThrow('No se pudo actualizar');
    });

    it('elimina una tarea', async () => {
        await deleteTask('task-123');

        expect(deleteDoc).toHaveBeenCalled();
    });

    it('propaga el error cuando falla la eliminación', async () => {
        deleteDoc.mockRejectedValue(new Error('No se pudo eliminar'));

        await expect(deleteTask('task-123')).rejects.toThrow(
            'No se pudo eliminar'
        );
    });

    it('escucha los cambios de tareas en tiempo real', () => {
        const onTasksChange = vi.fn();
        const onError = vi.fn();
        const unsubscribe = vi.fn();

        onSnapshot.mockImplementation((_query, callback) => {
            callback({
                docs: [
                    {
                        id: 'task-1',
                        data: () => ({
                            title: 'Tarea en tiempo real',
                            userId: 'user-123',
                            description: 'Prueba',
                            completed: false,
                            createdAt: null,
                        }),
                    },
                ],
            });

            return unsubscribe;
        });

        const result = subscribeToUserTasks(
            'user-123',
            onTasksChange,
            onError
        );

        expect(onSnapshot).toHaveBeenCalled();
        expect(onTasksChange).toHaveBeenCalledWith([
            {
                id: 'task-1',
                title: 'Tarea en tiempo real',
                userId: 'user-123',
                description: 'Prueba',
                completed: false,
                createdAt: null,
            },
        ]);

        expect(result).toBe(unsubscribe);
        expect(onError).toBeDefined();
    });
});
