import React, { useState } from "react";
import { registro } from "../services/api";
import {
    normalizarRut,
    rutValido,
    telefonoValido
} from "../utils/validaciones";

export default function Page13() {

    const [datos, setDatos] = useState({
        nombre: "",
        apellido: "",
        rut: "",
        telefono: "",
        email: "",
        password: "",
        confirmacion: ""
    });

    const [mostrar, setMostrar] = useState(false);
    const [error, setError] = useState("");
    const [exito, setExito] = useState(false);
    const [cargando, setCargando] = useState(false);

    function set(campo, valor) {

        setDatos(anterior => ({
            ...anterior,
            [campo]: valor
        }));

        setError("");
    }

    async function registrar(event) {

        event.preventDefault();

        if (cargando || exito) {
            return;
        }

        setError("");

        if (
            datos.nombre.trim().length < 2 ||
            datos.apellido.trim().length < 2
        ) {
            setError("Ingresa tu nombre y apellido.");
            return;
        }

        if (!rutValido(datos.rut)) {
            setError("Ingresa un RUT válido.");
            return;
        }

        if (!telefonoValido(datos.telefono)) {
            setError("El teléfono debe tener 9 dígitos.");
            return;
        }

        if (datos.password.length < 8) {
            setError(
                "La contraseña debe tener al menos 8 caracteres."
            );
            return;
        }

        if (
            new TextEncoder().encode(datos.password).length > 72
        ) {
            setError("La contraseña es demasiado larga.");
            return;
        }

        if (datos.password !== datos.confirmacion) {
            setError("Las contraseñas no coinciden.");
            return;
        }

        setCargando(true);

        try {

            await registro(
                datos.nombre.trim(),
                datos.email.trim(),
                datos.password,
                datos.apellido.trim(),
                normalizarRut(datos.rut),
                datos.telefono.replace(/\s/g, "")
            );

            setDatos(anterior => ({
                ...anterior,
                password: "",
                confirmacion: ""
            }));

            setExito(true);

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

                    <div className="col-lg-5">

                        <section className="acceso-imagen">

                            <div className="acceso-imagen-contenido">

                                <img
                                    src="/images/logo-dt.svg"
                                    alt="Hotel Descanso Total"
                                    width="300"
                                />

                                <h2>Tu próxima experiencia comienza aquí</h2>

                                <p>
                                    Crea tu cuenta, administra tus
                                    reservas y disfruta tu estadía.
                                </p>

                            </div>

                        </section>

                    </div>

                    <div className="col-lg-7">

                        <div className="acceso-formulario">

                            <span className="acceso-etiqueta">
                                ÚNETE A NUESTRA EXPERIENCIA
                            </span>

                            <h1>Crear cuenta</h1>

                            <p className="text-muted mb-4">
                                Registra tus datos para simplificar
                                tus próximas reservas.
                            </p>

                            {exito ? (

                                <>

                                    <div
                                        className="alert alert-success"
                                        role="status"
                                    >

                                        <h4>
                                            <i className="bi bi-check-circle me-2"></i>
                                            ¡Cuenta creada correctamente!
                                        </h4>

                                        Ya puedes iniciar sesión
                                        y realizar tus reservas.

                                    </div>

                                    <a
                                        href="/login"
                                        className="btn btn-dorado w-100"
                                    >
                                        Iniciar sesión
                                    </a>

                                </>

                            ) : (

                                <form onSubmit={registrar}>

                                    <fieldset disabled={cargando}>

                                        <div className="row g-3">

                                            {[
                                                ["nombre", "Nombre", "text", "given-name", 100],
                                                ["apellido", "Apellido", "text", "family-name", 100],
                                                ["rut", "RUT", "text", "off", 12],
                                                ["telefono", "Teléfono", "tel", "tel-national", 12],
                                                ["email", "Correo electrónico", "email", "email", 254]
                                            ].map(([campo, titulo, tipo, autocomplete, maximo]) => (

                                                <div
                                                    className={campo === "email"
                                                        ? "col-12"
                                                        : "col-md-6"}
                                                    key={campo}
                                                >

                                                    <label
                                                        htmlFor={"registro-" + campo}
                                                        className="form-label"
                                                    >
                                                        {titulo}
                                                    </label>

                                                    <input
                                                        id={"registro-" + campo}
                                                        className="form-control"
                                                        type={tipo}
                                                        value={datos[campo]}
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

                                            ))}

                                            <div className="col-md-6">

                                                <label
                                                    htmlFor="registroPassword"
                                                    className="form-label"
                                                >
                                                    Contraseña
                                                </label>

                                                <div className="input-group">

                                                    <input
                                                        id="registroPassword"
                                                        className="form-control"
                                                        type={mostrar
                                                            ? "text"
                                                            : "password"}
                                                        value={datos.password}
                                                        onChange={e =>
                                                            set("password", e.target.value)
                                                        }
                                                        autoComplete="new-password"
                                                        minLength={8}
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

                                            </div>

                                            <div className="col-md-6">

                                                <label
                                                    htmlFor="registroConfirmacion"
                                                    className="form-label"
                                                >
                                                    Confirmar contraseña
                                                </label>

                                                <input
                                                    id="registroConfirmacion"
                                                    className="form-control"
                                                    type={mostrar
                                                        ? "text"
                                                        : "password"}
                                                    value={datos.confirmacion}
                                                    onChange={e =>
                                                        set("confirmacion", e.target.value)
                                                    }
                                                    autoComplete="new-password"
                                                    required
                                                />

                                            </div>

                                            <div className="col-12">

                                                <div className="form-text">
                                                    Utiliza al menos 8 caracteres
                                                    en tu contraseña.
                                                </div>

                                            </div>

                                        </div>

                                        {error && (

                                            <div
                                                className="alert alert-danger mt-3"
                                                role="alert"
                                            >
                                                {error}
                                            </div>

                                        )}

                                        <button
                                            type="submit"
                                            className="btn btn-dorado w-100 mt-4"
                                            disabled={cargando}
                                        >

                                            <i className="bi bi-person-plus me-2"></i>

                                            {cargando
                                                ? "Creando cuenta..."
                                                : "Crear mi cuenta"}

                                        </button>

                                    </fieldset>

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

                </div>

            </div>

        </main>
    );
}