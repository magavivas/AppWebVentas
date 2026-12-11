import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo/Logo";
import { hasSessionExpired, signIn } from "./auth";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSending(true);
    try {
      // On success the panel replaces this screen
      await signIn(email.trim(), password);
    } catch (failure) {
      setError(failure.message);
      setIsSending(false);
    }
  }

  return (
    <main className="admin-card">
      <Logo />
      <h1>Administración</h1>

      {hasSessionExpired() && !error && (
        <p className="admin-notice">Tu sesión venció. Volvé a ingresar.</p>
      )}

      <form onSubmit={handleSubmit}>
        <label className="field">
          Correo
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>

        <label className="field">
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>

        {error && (
          <p className="admin-error" role="alert">
            {error}
          </p>
        )}

        <button className="admin-btn admin-btn--primary" type="submit" disabled={isSending}>
          {isSending ? "Ingresando…" : "Ingresar"}
        </button>
      </form>

      <Link className="admin-btn admin-btn--secondary" to="/">
        Volver a la tienda
      </Link>
    </main>
  );
}

export default Login;
