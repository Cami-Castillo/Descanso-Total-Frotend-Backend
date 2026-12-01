
import React, { useState } from "react";
import { login } from "../services/api";

export default function Login({ onLogin }) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function ingresar(event) {
    event.preventDefault();
    setError("");
    setCargando(true);

    try {
      const usuario = await login(email, password);
      onLogin(usuario);
    } catch (e) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="container py-5">
      <div
        className="card shadow-sm mx-auto"
        style={{ maxWidth: 470 }}
      >
        <div className="card-body p-4">

          <h1 style={{ color: "#0b2d48" }}>
            Iniciar sesión
          </h1>

          <p className="text-muted">
            Hotel Descanso Total
          </p>

          <form onSubmit={ingresar}>

            <label className="form-label w-100">
              Correo electrónico

              <input
                className="form-control"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </label>

            <label className="form-label w-100">
              Contraseña

              <input
                className="form-control"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={cargando}
            >
              {cargando ? "Ingresando..." : "Ingresar"}
            </button>

          </form>

          <a href="/" className="btn btn-link mt-3">
            Volver al inicio
          </a>

        </div>
      </div>
    </main>
  );
}
