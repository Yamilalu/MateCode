
import { describe, it, expect, vi, beforeEach } from 'vitest';

const { addDoc, collection, serverTimestamp, getDocs, query, where, orderBy, updateDoc, deleteDoc, doc } = vi.hoisted(() => ({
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
}));

vi.mock('./firebase', () => ({
    db: {},
}));

import {
    createTask,
    getUserTasks,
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

    it('actualiza una tarea', async () => {
        const changes = { title: 'Nuevo título' };

        await updateTask('task-123', changes);

        expect(doc).toHaveBeenCalled();
        expect(updateDoc).toHaveBeenCalledWith(
            doc.mock.results[0].value,
            changes
        );
    });

    it('elimina una tarea', async () => {
        await deleteTask('task-123');

        expect(deleteDoc).toHaveBeenCalled();
    });
});
