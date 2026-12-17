
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { SparkleIcon } from "./MagicIcons";

export default function ProtectedRoute() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <main className="auth-shell">
                <div className="surface-card loading-card">
                    <span className="brand-emblem">
                        <SparkleIcon size={22} />
                    </span>
                    <p>Verificando sesión...</p>
                </div>
            </main>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}
