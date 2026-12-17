
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../services/authService";
import { MagicDivider, SparkleIcon } from "../components/MagicIcons";

export default function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            await registerUser(email, password, name);
            navigate("/dashboard");
        } catch {
            setError("No se pudo crear la cuenta. Revisá los datos ingresados.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="auth-shell">
            <section className="surface-card auth-card">
                <header className="auth-header">
                    <span className="brand-emblem">
                        <SparkleIcon size={23} />
                    </span>
                    <span className="auth-brand">MateCode</span>
                    <h1 className="auth-title">Crear cuenta</h1>
                    <p className="auth-subtitle">
                        Creá tu cuenta para empezar a organizar tu día con claridad.
                    </p>
                </header>

                <MagicDivider />

                <form className="clean-form" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label htmlFor="name">Nombre</label>
                        <input
                            id="name"
                            type="text"
                            placeholder="Tu nombre completo"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            required
                        />
                    </div>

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
                            placeholder="Mínimo 6 caracteres"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            minLength={6}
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
                        {loading ? "Creando cuenta..." : "Registrarme"}
                    </button>
                </form>
            </section>
        </main>
    );
}
