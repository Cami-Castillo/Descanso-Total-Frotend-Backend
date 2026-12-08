import React, { useState } from "react";
import { login } from "../services/api";

export default function Login({ onLogin }) {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [mostrar, setMostrar] = useState(false);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    async function ingresar(event) {

        event.preventDefault();

        setError("");
        setCargando(true);

        try {

            const usuario = await login(email.trim(), password);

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

                        <label
                            htmlFor="loginEmail"
                            className="form-label"
                        >
                            Correo electrónico
                        </label>

                        <input
                            id="loginEmail"
                            className="form-control mb-3"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            autoComplete="username"
                            required
                        />

                        <label
                            htmlFor="loginPassword"
                            className="form-label"
                        >
                            Contraseña
                        </label>

                        <div className="input-group mb-3">

                            <input
                                id="loginPassword"
                                className="form-control"
                                type={mostrar ? "text" : "password"}
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                aria-label={
                                    mostrar
                                        ? "Ocultar contraseña"
                                        : "Mostrar contraseña"
                                }
                                onClick={() => setMostrar(!mostrar)}
                            >
                                <i className={
                                    mostrar
                                        ? "bi bi-eye-slash"
                                        : "bi bi-eye"
                                }></i>
                            </button>

                        </div>

                        {error && (
                            <div className="alert alert-danger" role="alert">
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

                    <hr />

                    <p className="text-center text-muted">
                        ¿Todavía no tienes una cuenta?
                    </p>

                    <a
                        href="/registro"
                        className="btn btn-outline-primary w-100"
                    >
                        Crear cuenta
                    </a>

                    <a
                        href="/"
                        className="btn btn-link w-100 mt-2"
                    >
                        Volver al inicio
                    </a>

                </div>

            </div>

        </main>
    );
}