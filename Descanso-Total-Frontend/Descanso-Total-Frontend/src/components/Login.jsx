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

        if (cargando) {
            return;
        }

        setError("");
        setCargando(true);

        try {

            const usuario = await login(
                email.trim(),
                password
            );

            onLogin(usuario);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    return (
        <main className="hotel-acceso">

            <div className="container">

                <div className="row g-0 acceso-panel">

                    <div className="col-lg-6">

                        <section className="acceso-imagen">

                            <div className="acceso-imagen-contenido">

                                <img
                                    src="/images/logo-dt.svg"
                                    alt="Hotel Descanso Total"
                                    width="320"
                                />

                                <h2>Bienvenido a tu descanso</h2>

                                <p>
                                    Disfruta una experiencia
                                    inolvidable frente al mar.
                                </p>

                            </div>

                        </section>

                    </div>

                    <div className="col-lg-6">

                        <div className="acceso-formulario">

                            <span className="acceso-etiqueta">
                                ACCEDE A TU CUENTA
                            </span>

                            <h1>Iniciar sesión</h1>

                            <p className="text-muted mb-4">
                                Bienvenido a Hotel Descanso Total.
                            </p>

                            <form onSubmit={ingresar}>

                                <fieldset disabled={cargando}>

                                    <label
                                        htmlFor="loginEmail"
                                        className="form-label"
                                    >
                                        Correo electrónico
                                    </label>

                                    <input
                                        id="loginEmail"
                                        className="form-control mb-4"
                                        type="email"
                                        value={email}
                                        onChange={e =>
                                            setEmail(e.target.value)
                                        }
                                        placeholder="correo@ejemplo.com"
                                        autoComplete="username"
                                        required
                                    />

                                    <label
                                        htmlFor="loginPassword"
                                        className="form-label"
                                    >
                                        Contraseña
                                    </label>

                                    <div className="input-group mb-4">

                                        <input
                                            id="loginPassword"
                                            className="form-control"
                                            type={mostrar
                                                ? "text"
                                                : "password"}
                                            value={password}
                                            onChange={e =>
                                                setPassword(e.target.value)
                                            }
                                            autoComplete="current-password"
                                            required
                                        />

                                        <button
                                            type="button"
                                            className="btn btn-outline-secondary"
                                            aria-label={mostrar
                                                ? "Ocultar contraseña"
                                                : "Mostrar contraseña"}
                                            onClick={() =>
                                                setMostrar(!mostrar)
                                            }
                                        >

                                            <i className={mostrar
                                                ? "bi bi-eye-slash"
                                                : "bi bi-eye"}>
                                            </i>

                                        </button>

                                    </div>

                                    {error && (

                                        <div
                                            className="alert alert-danger"
                                            role="alert"
                                        >
                                            {error}
                                        </div>

                                    )}

                                    <button
                                        type="submit"
                                        className="btn btn-dorado w-100"
                                        disabled={cargando}
                                    >

                                        <i className="bi bi-box-arrow-in-right me-2"></i>

                                        {cargando
                                            ? "Ingresando..."
                                            : "Iniciar sesión"}

                                    </button>

                                </fieldset>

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
                                className="btn btn-link mt-3"
                            >
                                Volver al inicio
                            </a>

                        </div>

                    </div>

                </div>

            </div>

        </main>
    );
}