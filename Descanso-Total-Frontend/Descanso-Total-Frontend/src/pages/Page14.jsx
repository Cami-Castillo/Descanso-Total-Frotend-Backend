import React, { useEffect, useState } from "react";
import { perfil, actualizarPerfil } from "../services/api";

export default function Page14({ onPerfilActualizado }) {

    const [datos, setDatos] = useState(null);
    const [nombre, setNombre] = useState("");

    const [passwordActual, setPasswordActual] = useState("");
    const [passwordNueva, setPasswordNueva] = useState("");
    const [confirmacion, setConfirmacion] = useState("");

    const [cambiarPassword, setCambiarPassword] = useState(false);

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {

        perfil()
            .then(resultado => {

                setDatos(resultado);
                setNombre(resultado.nombre);
            })
            .catch(e => setError(e.message))
            .finally(() => setCargando(false));

    }, []);

    async function guardar(event) {

        event.preventDefault();

        setError("");
        setMensaje("");

        if (nombre.trim().length < 2) {

            setError("Debes ingresar un nombre válido.");

            return;
        }

        if (cambiarPassword) {

            if (!passwordActual) {

                setError("Ingresa tu contraseña actual.");

                return;
            }

            if (passwordNueva.length < 8) {

                setError("La nueva contraseña debe tener al menos 8 caracteres.");

                return;
            }

            if (passwordNueva !== confirmacion) {

                setError("Las contraseñas no coinciden.");

                return;
            }
        }

        setGuardando(true);

        try {

            const resultado = await actualizarPerfil({

                nombre: nombre.trim(),

                passwordActual: cambiarPassword
                    ? passwordActual
                    : "",

                passwordNueva: cambiarPassword
                    ? passwordNueva
                    : ""
            });

            setDatos(resultado);
            setNombre(resultado.nombre);

            setPasswordActual("");
            setPasswordNueva("");
            setConfirmacion("");
            setCambiarPassword(false);

            onPerfilActualizado?.(resultado);

            setMensaje("Perfil actualizado correctamente.");

        } catch (e) {

            setError(e.message);

        } finally {

            setGuardando(false);
        }
    }

    function nombreRol(rol) {

        const roles = {

            ADMIN: "Administrador",
            RECEPCION: "Recepcionista",
            LIMPIEZA: "Personal de limpieza",
            CLIENTE: "Cliente"
        };

        return roles[rol] || rol;
    }

    if (cargando) {

        return (
            <main className="container py-5">
                Cargando perfil...
            </main>
        );
    }

    if (!datos) {

        return (
            <main className="container py-5">

                <div className="alert alert-danger" role="alert">
                    {error || "No fue posible cargar el perfil."}
                </div>

                <a href="/" className="btn btn-secondary">
                    Volver al inicio
                </a>

            </main>
        );
    }

    return (
        <main className="container py-5">

            <h1 className="mb-4" style={{ color: "#0b2d48" }}>
                Mi cuenta
            </h1>

            <div className="row g-4">

                <div className="col-md-4">

                    <div className="card shadow-sm">

                        <div className="card-body text-center">

                            <i
                                className="bi bi-person-circle"
                                style={{ fontSize: "70px", color: "#0b2d48" }}
                            ></i>

                            <h4 className="mt-3">
                                {datos.nombre}
                            </h4>

                            <p className="text-muted">
                                {datos.email}
                            </p>

                            <span className="badge bg-primary">
                                {nombreRol(datos.rol)}
                            </span>

                            {datos.rol === "CLIENTE" && (

                                <a
                                    href="/mis-reservas"
                                    className="btn btn-outline-primary w-100 mt-4"
                                >
                                    Mis reservas
                                </a>
                            )}

                        </div>

                    </div>

                </div>

                <div className="col-md-8">

                    <div className="card shadow-sm">

                        <div className="card-body p-4">

                            <h3>Datos personales</h3>

                            <form onSubmit={guardar}>

                                <label
                                    htmlFor="perfilNombre"
                                    className="form-label"
                                >
                                    Nombre completo
                                </label>

                                <input
                                    id="perfilNombre"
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
                                    htmlFor="perfilEmail"
                                    className="form-label"
                                >
                                    Correo electrónico
                                </label>

                                <input
                                    id="perfilEmail"
                                    className="form-control mb-3 bg-body-secondary"
                                    type="email"
                                    value={datos.email}
                                    disabled
                                />
                                
                                <label
                                    htmlFor="perfilRol"
                                    className="form-label"
                                >
                                    Tipo de cuenta
                                </label>

                                <input
                                    id="perfilRol"
                                    className="form-control mb-3 bg-body-secondary"
                                    value={nombreRol(datos.rol)}
                                    disabled
                                />

                                <hr />

                                <div className="form-check mb-3">

                                    <input
                                        id="cambiarPassword"
                                        className="form-check-input"
                                        type="checkbox"
                                        checked={cambiarPassword}
                                        onChange={e =>
                                            setCambiarPassword(e.target.checked)
                                        }
                                    />

                                    <label
                                        htmlFor="cambiarPassword"
                                        className="form-check-label"
                                    >
                                        Cambiar contraseña
                                    </label>

                                </div>

                                {cambiarPassword && (

                                    <>

                                        <label
                                            htmlFor="passwordActual"
                                            className="form-label"
                                        >
                                            Contraseña actual
                                        </label>

                                        <input
                                            id="passwordActual"
                                            className="form-control mb-3"
                                            type="password"
                                            value={passwordActual}
                                            onChange={e =>
                                                setPasswordActual(e.target.value)
                                            }
                                            autoComplete="current-password"
                                            required
                                        />

                                        <label
                                            htmlFor="passwordNueva"
                                            className="form-label"
                                        >
                                            Nueva contraseña
                                        </label>

                                        <input
                                            id="passwordNueva"
                                            className="form-control mb-3"
                                            type="password"
                                            value={passwordNueva}
                                            onChange={e =>
                                                setPasswordNueva(e.target.value)
                                            }
                                            autoComplete="new-password"
                                            minLength={8}
                                            required
                                        />

                                        <label
                                            htmlFor="confirmarPassword"
                                            className="form-label"
                                        >
                                            Confirmar nueva contraseña
                                        </label>

                                        <input
                                            id="confirmarPassword"
                                            className="form-control mb-3"
                                            type="password"
                                            value={confirmacion}
                                            onChange={e =>
                                                setConfirmacion(e.target.value)
                                            }
                                            autoComplete="new-password"
                                            required
                                        />

                                        <div className="alert alert-info">
                                            Al cambiar tu contraseña deberás
                                            iniciar sesión nuevamente.
                                        </div>

                                    </>
                                )}

                                {error && (

                                    <div
                                        className="alert alert-danger"
                                        role="alert"
                                    >
                                        {error}
                                    </div>
                                )}

                                {mensaje && (

                                    <div
                                        className="alert alert-success"
                                        role="status"
                                    >
                                        {mensaje}
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={guardando}
                                >
                                    {guardando
                                        ? "Guardando..."
                                        : "Guardar cambios"}
                                </button>

                            </form>

                        </div>

                    </div>

                </div>

            </div>

        </main>
    );
}