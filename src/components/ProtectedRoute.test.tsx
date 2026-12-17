
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../contexts/AuthContext';

// Simulamos el contexto de autenticación
vi.mock('../contexts/AuthContext', () => ({
    useAuth: vi.fn(),
}));

const mockedUseAuth = vi.mocked(useAuth);

describe('ProtectedRoute', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('muestra el mensaje mientras verifica la sesión', () => {
        mockedUseAuth.mockReturnValue({
            user: null,
            loading: true,
        });

        render(
            <MemoryRouter>
                <ProtectedRoute />
            </MemoryRouter>
        );

        expect(screen.getByText(/verificando sesi/i)).toBeInTheDocument();
    });

    it('redirige al login si no hay un usuario autenticado', () => {
        mockedUseAuth.mockReturnValue({
            user: null,
            loading: false,
        });

        render(
            <MemoryRouter initialEntries={['/dashboard']}>
                <Routes>
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<h1>Dashboard privado</h1>} />
                    </Route>
                    <Route path="/login" element={<h1>Iniciar sesión</h1>} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
    });

    it('muestra el contenido si hay un usuario autenticado', () => {
        mockedUseAuth.mockReturnValue({
            user: { uid: 'usuario-123' } as never,
            loading: false,
        });

        render(
            <MemoryRouter initialEntries={['/dashboard']}>
                <Routes>
                    <Route element={<ProtectedRoute />}>
                        <Route path="/dashboard" element={<h1>Dashboard privado</h1>} />
                    </Route>
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByRole('heading', { name: 'Dashboard privado' })).toBeInTheDocument();
    });
});
