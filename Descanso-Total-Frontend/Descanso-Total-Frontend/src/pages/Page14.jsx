import React, { useEffect, useState } from "react";
import { perfil, actualizarPerfil } from "../services/api";
import {
    normalizarRut,
    rutValido,
    telefonoValido
} from "../utils/validaciones";

export default function Page14({ onPerfilActualizado }) {

    const [datos, setDatos] = useState(null);

    const [formulario, setFormulario] = useState({
        nombre: "",
        apellido: "",
        rut: "",
        telefono: "",
        passwordActual: "",
        passwordNueva: "",
        confirmacion: ""
    });

    const [cambiarPassword, setCambiarPassword] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(true);
    const [guardando, setGuardando] = useState(false);

    function cargarDatos(resultado) {

        setDatos(resultado);

        setFormulario({
            nombre: resultado.nombre || "",
            apellido: resultado.apellido || "",
            rut: resultado.rut || "",
            telefono: resultado.telefono || "",
            passwordActual: "",
            passwordNueva: "",
            confirmacion: ""
        });
    }

    useEffect(() => {

        perfil()
            .then(cargarDatos)
            .catch(e => setError(e.message))
            .finally(() => setCargando(false));

    }, []);

    function set(campo, valor) {

        setFormulario(anterior => ({
            ...anterior,
            [campo]: valor
        }));

        setError("");
        setMensaje("");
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

    const esCliente = datos?.rol === "CLIENTE";

    const perfilIncompleto = esCliente && (
        !datos.apellido ||
        !datos.rut ||
        !datos.telefono
    );

    async function guardar(event) {

        event.preventDefault();

        if (guardando) {
            return;
        }

        setError("");
        setMensaje("");

        if (formulario.nombre.trim().length < 2) {
            setError("Ingresa un nombre válido.");
            return;
        }

        if (esCliente) {

            if (formulario.apellido.trim().length < 2) {
                setError("Ingresa un apellido válido.");
                return;
            }

            if (!rutValido(formulario.rut)) {
                setError("Ingresa un RUT válido.");
                return;
            }

            if (!telefonoValido(formulario.telefono)) {
                setError("El teléfono debe tener 9 dígitos.");
                return;
            }
        }

        if (cambiarPassword) {

            if (!formulario.passwordActual) {
                setError("Ingresa tu contraseña actual.");
                return;
            }

            if (
                formulario.passwordNueva.length < 8 ||
                new TextEncoder().encode(
                    formulario.passwordNueva
                ).length > 72
            ) {
                setError("La nueva contraseña no es válida.");
                return;
            }

            if (
                formulario.passwordNueva !==
                formulario.confirmacion
            ) {
                setError("Las contraseñas no coinciden.");
                return;
            }
        }

        const solicitud = {
            nombre: formulario.nombre.trim(),

            passwordActual: cambiarPassword
                ? formulario.passwordActual
                : "",

            passwordNueva: cambiarPassword
                ? formulario.passwordNueva
                : ""
        };

        if (esCliente) {

            solicitud.apellido = formulario.apellido.trim();

            solicitud.rut = normalizarRut(formulario.rut);

            solicitud.telefono =
                formulario.telefono.replace(/\s/g, "");
        }

        setGuardando(true);

        try {

            const resultado = await actualizarPerfil(solicitud);

            if (solicitud.passwordNueva) {
                return;
            }

            cargarDatos(resultado);

            setCambiarPassword(false);

            onPerfilActualizado?.(resultado);

            setMensaje("Perfil actualizado correctamente.");

        } catch (e) {

            setError(e.message);

        } finally {

            setGuardando(false);

        }
    }

    if (cargando) {

        return (
            <main className="container py-5 text-center">

                <div className="spinner-border text-primary"></div>

                <p className="mt-3">
                    Cargando perfil...
                </p>

            </main>
        );
    }

    if (!datos) {

        return (
            <main className="container py-5">

                <div className="alert alert-danger" role="alert">
                    {error || "No fue posible cargar el perfil."}
                </div>

                <a href="/" className="btn btn-primary">
                    Volver al inicio
                </a>

            </main>
        );
    }

    const campos = [
        ["nombre", esCliente ? "Nombre" : "Nombre completo",
            "text", esCliente ? "given-name" : "name", 100]
    ];

    if (esCliente) {

        campos.push(
            ["apellido", "Apellido", "text", "family-name", 100],
            ["rut", "RUT", "text", "off", 12],
            ["telefono", "Teléfono", "tel", "tel-national", 12]
        );
    }

    return (
        <main>

            <section className="perfil-banner">

                <h1>Mi cuenta</h1>

                <p>
                    Administra tu información personal
                    y la seguridad de tu cuenta.
                </p>

            </section>

            <div className="container perfil-contenido">

                <div className="row g-4">

                    <div className="col-lg-4">

                        <aside className="perfil-identidad">

                            <i className="bi bi-person-circle"></i>

                            <h2>
                                {datos.nombre}
                                {datos.apellido
                                    ? " " + datos.apellido
                                    : ""}
                            </h2>

                            <p>{datos.email}</p>

                            <span className="perfil-rol">
                                {nombreRol(datos.rol)}
                            </span>

                            {esCliente && (

                                <>

                                    <hr />

                                    <a
                                        href="/mis-reservas"
                                        className="btn btn-outline-light w-100 mb-3"
                                    >

                                        <i className="bi bi-calendar-check me-2"></i>

                                        Mis reservas

                                    </a>

                                    <a
                                        href="/rf01-disponibilidad"
                                        className="btn btn-dorado w-100"
                                    >

                                        <i className="bi bi-calendar-plus me-2"></i>

                                        Nueva reserva

                                    </a>

                                </>

                            )}

                        </aside>

                    </div>

                    <div className="col-lg-8">

                        {perfilIncompleto && (

                            <div className="alert alert-warning">

                                <i className="bi bi-info-circle me-2"></i>

                                Completa tus datos personales para
                                agilizar tus próximas reservas.

                            </div>

                        )}

                        <form onSubmit={guardar}>

                            <fieldset disabled={guardando}>

                                <section className="perfil-panel">

                                    <h2>

                                        <i className="bi bi-person me-2"></i>

                                        Datos personales

                                    </h2>

                                    <p className="text-muted">
                                        Mantén actualizada tu información.
                                    </p>

                                    <div className="row g-3">

                                        {campos.map(
                                            ([campo, titulo, tipo, autocomplete, maximo]) => (

                                                <div
                                                    className="col-md-6"
                                                    key={campo}
                                                >

                                                    <label
                                                        htmlFor={"perfil-" + campo}
                                                        className="form-label"
                                                    >
                                                        {titulo}
                                                    </label>

                                                    <input
                                                        id={"perfil-" + campo}
                                                        className="form-control"
                                                        type={tipo}
                                                        value={formulario[campo]}
                                                        onChange={e =>
                                                            set(campo, e.target.value)
                                                        }
                                                        autoComplete={autocomplete}
                                                        maxLength={maximo}
                                                        required
                                                    />

                                                    {campo === "rut" && (
                                                        <div className="form-text">
                                                            Ejemplo: 12345678-5
                                                        </div>
                                                    )}

                                                    {campo === "telefono" && (
                                                        <div className="form-text">
                                                            Ingresa 9 dígitos.
                                                        </div>
                                                    )}

                                                </div>

                                            )
                                        )}

                                        <div className="col-md-6">

                                            <label
                                                htmlFor="perfilEmail"
                                                className="form-label"
                                            >
                                                Correo electrónico
                                            </label>

                                            <input
                                                id="perfilEmail"
                                                className="form-control bg-body-secondary"
                                                type="email"
                                                value={datos.email}
                                                disabled
                                            />

                                        </div>

                                        <div className="col-md-6">

                                            <label
                                                htmlFor="perfilRol"
                                                className="form-label"
                                            >
                                                Tipo de cuenta
                                            </label>

                                            <input
                                                id="perfilRol"
                                                className="form-control bg-body-secondary"
                                                value={nombreRol(datos.rol)}
                                                disabled
                                            />

                                        </div>

                                    </div>

                                </section>

                                <section className="perfil-panel">

                                    <h2>

                                        <i className="bi bi-shield-lock me-2"></i>

                                        Seguridad

                                    </h2>

                                    <p className="text-muted">
                                        Protege el acceso a tu cuenta.
                                    </p>

                                    <div className="form-check">

                                        <input
                                            id="cambiarPassword"
                                            className="form-check-input"
                                            type="checkbox"
                                            checked={cambiarPassword}
                                            onChange={e =>
                                                setCambiarPassword(
                                                    e.target.checked
                                                )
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

                                        <div className="mt-4">

                                            {[
                                                ["passwordActual", "Contraseña actual", "current-password"],
                                                ["passwordNueva", "Nueva contraseña", "new-password"],
                                                ["confirmacion", "Confirmar nueva contraseña", "new-password"]
                                            ].map(([campo, titulo, autocomplete]) => (

                                                <div
                                                    className="mb-3"
                                                    key={campo}
                                                >

                                                    <label
                                                        htmlFor={"perfil-" + campo}
                                                        className="form-label"
                                                    >
                                                        {titulo}
                                                    </label>

                                                    <input
                                                        id={"perfil-" + campo}
                                                        className="form-control"
                                                        type="password"
                                                        value={formulario[campo]}
                                                        onChange={e =>
                                                            set(campo, e.target.value)
                                                        }
                                                        autoComplete={autocomplete}
                                                        required
                                                    />

                                                </div>

                                            ))}

                                            <div className="alert alert-info">

                                                Al cambiar tu contraseña
                                                deberás iniciar sesión nuevamente.

                                            </div>

                                        </div>

                                    )}

                                </section>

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
                                    className="btn btn-dorado"
                                    disabled={guardando}
                                >

                                    <i className="bi bi-check-circle me-2"></i>

                                    {guardando
                                        ? "Guardando..."
                                        : "Guardar cambios"}

                                </button>

                            </fieldset>

                        </form>

                    </div>

                </div>

            </div>

        </main>
    );
}