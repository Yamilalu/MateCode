
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser, loginWithGoogle } from "../services/authService";
import { BookIcon, GoogleIcon, MagicDivider } from "../components/MagicIcons";

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            await loginUser(email, password);
            navigate("/dashboard");
        } catch {
            setError("No se pudo iniciar sesión. Revisá tu email y contraseña.");
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError("");
        setLoading(true);

        try {
            await loginWithGoogle();
            navigate("/dashboard");
        } catch {
            setError("No se pudo iniciar sesión con Google. Intentá nuevamente.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-shell">
            <section className="surface-card auth-card">
                <header className="auth-header">
                    <span className="brand-emblem">
                        <BookIcon size={23} />
                    </span>
                    <span className="auth-brand">MateCode</span>
                    <h1 className="auth-title">Iniciar sesión</h1>
                    <p className="auth-subtitle">
                        Ingresá a tu espacio personal para organizar y seguir tus tareas.
                    </p>
                </header>

                <MagicDivider />

                <form className="clean-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="tu.nombre@correo.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="password">Contraseña</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            required
                        />
                    </div>

                    {error && (
                        <p className="soft-alert" role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        className="btn btn-primary auth-submit"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Ingresando..." : "Ingresar"}
                    </button>
                </form>

                <div className="auth-divider">
                    <span>o también podés</span>
                </div>

                <button
                    className="btn btn-google"
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                >
                    <GoogleIcon size={18} />
                    Continuar con Google
                </button>

                <p className="auth-footer">
                    ¿No tenés una cuenta?{" "}
                    <Link className="auth-link" to="/register">
                        Crear cuenta
                    </Link>
                </p>
            </section>
        </main>
    );
}
