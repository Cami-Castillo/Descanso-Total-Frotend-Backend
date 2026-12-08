import React, { useState } from "react";
import { registro } from "../services/api";

export default function Page13() {

    const [nombre, setNombre] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmacion, setConfirmacion] = useState("");
    const [mostrar, setMostrar] = useState(false);

    const [error, setError] = useState("");
    const [exito, setExito] = useState(false);
    const [cargando, setCargando] = useState(false);

    async function registrar(event) {

        event.preventDefault();

        setError("");

        if (nombre.trim().length < 2) {

            setError("Debes ingresar tu nombre.");

            return;
        }

        if (password.length < 8) {

            setError("La contraseña debe tener al menos 8 caracteres.");

            return;
        }

        if (password !== confirmacion) {

            setError("Las contraseñas no coinciden.");

            return;
        }

        setCargando(true);

        try {

            await registro(
                nombre.trim(),
                email.trim(),
                password
            );

            setPassword("");
            setConfirmacion("");
            setExito(true);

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
                style={{ maxWidth: 500 }}
            >

                <div className="card-body p-4">

                    <h1 style={{ color: "#0b2d48" }}>
                        Crear cuenta
                    </h1>

                    <p className="text-muted">
                        Regístrate en Hotel Descanso Total.
                    </p>

                    {exito ? (

                        <>

                            <div className="alert alert-success">

                                <h5>¡Cuenta creada correctamente!</h5>

                                Ya puedes iniciar sesión y realizar tus reservas.

                            </div>

                            <a
                                href="/login"
                                className="btn btn-primary w-100"
                            >
                                Iniciar sesión
                            </a>

                        </>

                    ) : (

                        <form onSubmit={registrar}>

                            <label
                                htmlFor="registroNombre"
                                className="form-label"
                            >
                                Nombre completo
                            </label>

                            <input
                                id="registroNombre"
                                className="form-control mb-3"
                                type="text"
                                value={nombre}
                                onChange={e => setNombre(e.target.value)}
                                autoComplete="name"
                                minLength={2}
                                maxLength={100}
                                required
                            />

                            <label
                                htmlFor="registroEmail"
                                className="form-label"
                            >
                                Correo electrónico
                            </label>

                            <input
                                id="registroEmail"
                                className="form-control mb-3"
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                            />

                            <label
                                htmlFor="registroPassword"
                                className="form-label"
                            >
                                Contraseña
                            </label>

                            <div className="input-group mb-2">

                                <input
                                    id="registroPassword"
                                    className="form-control"
                                    type={mostrar ? "text" : "password"}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                    minLength={8}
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

                            <div className="form-text mb-3">
                                Utiliza al menos 8 caracteres y una contraseña segura.
                            </div>

                            <label
                                htmlFor="registroConfirmacion"
                                className="form-label"
                            >
                                Confirmar contraseña
                            </label>

                            <input
                                id="registroConfirmacion"
                                className="form-control mb-3"
                                type={mostrar ? "text" : "password"}
                                value={confirmacion}
                                onChange={e => setConfirmacion(e.target.value)}
                                autoComplete="new-password"
                                required
                            />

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
                                className="btn btn-primary w-100"
                                disabled={cargando}
                            >
                                {cargando
                                    ? "Creando cuenta..."
                                    : "Registrarme"}
                            </button>

                            <hr />

                            <p className="text-center">
                                ¿Ya tienes una cuenta?
                            </p>

                            <a
                                href="/login"
                                className="btn btn-outline-primary w-100"
                            >
                                Iniciar sesión
                            </a>

                        </form>
                    )}

                </div>

            </div>

        </main>
    );
}