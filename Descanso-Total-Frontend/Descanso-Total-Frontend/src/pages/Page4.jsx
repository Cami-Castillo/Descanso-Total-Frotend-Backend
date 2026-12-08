import React, { useState, useEffect } from "react";
import { api, disponibilidad, perfil } from "../services/api";

import {
    normalizarRut,
    rutValido,
    telefonoValido
} from "../utils/validaciones";

import {
    agruparHabitaciones,
    categoriaHabitacion,
    imagenHabitacion
} from "../utils/habitaciones";

const moneda = numero =>
    "$" + Number(numero ?? 0).toLocaleString("es-CL");

const fecha = valor =>
    valor ? valor.split("-").reverse().join("-") : "";

const hoy = () => {
    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function Page4({ user }) {

    const params = new URLSearchParams(window.location.search);

    const esCliente = user?.rol === "CLIENTE";

    const nombres = esCliente
        ? (user.nombre || "").trim().split(/\s+/)
        : [];

    const [datos, setDatos] = useState({
        nombre: nombres[0] || "",
        apellido: nombres.slice(1).join(" "),
        email: esCliente ? user.email : "",
        telefono: "",
        rut: "",
        entrada: params.get("entrada") || "",
        salida: params.get("salida") || "",
        huespedes: params.get("huespedes") || "2",
        habitacion: params.get("habitacion") || "",
        condiciones: false
    });

    const [error, setError] = useState("");
    const [errorDisponibilidad, setErrorDisponibilidad] = useState("");
    const [reserva, setReserva] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [buscando, setBuscando] = useState(false);
    const [opciones, setOpciones] = useState([]);
    const [cargandoPerfil, setCargandoPerfil] = useState(esCliente);
    const [errorPerfil, setErrorPerfil] = useState("");

    function set(campo, valor) {

        setDatos(anterior => ({
            ...anterior,
            [campo]: valor,

            ...(["entrada", "salida", "huespedes"].includes(campo)
                ? { habitacion: "" }
                : {})
        }));

        setError("");
    }

    useEffect(() => {

        if (!esCliente) {
            setCargandoPerfil(false);
            return;
        }

        let activo = true;

        setCargandoPerfil(true);
        setErrorPerfil("");

        perfil()
            .then(resultado => {

                if (activo) {

                    setDatos(anterior => ({
                        ...anterior,
                        nombre: resultado.nombre || "",
                        apellido: resultado.apellido || "",
                        email: resultado.email || "",
                        rut: resultado.rut || "",
                        telefono: resultado.telefono || ""
                    }));
                }
            })
            .catch(e => {

                if (activo) {
                    setErrorPerfil(
                        "No se pudo cargar tu perfil: " + e.message
                    );
                }
            })
            .finally(() => {

                if (activo) {
                    setCargandoPerfil(false);
                }
            });

        return () => {
            activo = false;
        };

    }, [esCliente, user?.email]);

    useEffect(() => {

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = "/styles/RF02-Registrar reserva-estilos.css";

        document.head.appendChild(link);

        return () => link.remove();

    }, []);

    useEffect(() => {

        let activo = true;

        setOpciones([]);
        setBuscando(false);
        setErrorDisponibilidad("");

        if (
            datos.entrada &&
            datos.entrada >= hoy() &&
            datos.salida > datos.entrada &&
            Number.isInteger(Number(datos.huespedes)) &&
            Number(datos.huespedes) > 0
        ) {

            setBuscando(true);

            disponibilidad(
                datos.entrada,
                datos.salida,
                datos.huespedes
            )
                .then(habitaciones => {

                    if (activo) {

                        setOpciones(habitaciones);

                        setDatos(anterior => ({
                            ...anterior,
                            habitacion: habitaciones.some(
                                h => h.clave === anterior.habitacion
                            )
                                ? anterior.habitacion
                                : ""
                        }));
                    }
                })
                .catch(e => {

                    if (activo) {
                        setErrorDisponibilidad(e.message);
                    }

                })
                .finally(() => {

                    if (activo) {
                        setBuscando(false);
                    }

                });
        }

        return () => {
            activo = false;
        };

    }, [
        datos.entrada,
        datos.salida,
        datos.huespedes
    ]);

    const grupos = agruparHabitaciones(opciones);

    const hab = opciones.find(
        h => h.clave === datos.habitacion
    );

    const grupoSeleccionado = grupos.find(
        grupo => grupo.habitaciones.some(
            h => h.clave === datos.habitacion
        )
    );

    const categoria = hab
        ? categoriaHabitacion(hab.nombre)
        : "";

    const noches =
        datos.entrada &&
        datos.salida &&
        datos.salida > datos.entrada

            ? Math.round(
                (
                    Date.parse(datos.salida) -
                    Date.parse(datos.entrada)
                ) / 86400000
            )

            : 0;

    function seleccionarCategoria(id) {

        const grupo = grupos.find(g => g.id === id);

        if (!grupo) {
            set("habitacion", "");
            return;
        }

        set("habitacion", grupo.habitaciones[0].clave);
    }

    async function enviar(e) {

        e.preventDefault();

        if (
            enviando ||
            reserva ||
            buscando ||
            cargandoPerfil ||
            errorPerfil
        ) {
            return;
        }

        setError("");

        if (
            datos.nombre.trim().length < 2 ||
            datos.apellido.trim().length < 2
        ) {
            setError(
                "Nombre y apellido deben tener al menos 2 caracteres."
            );
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email.trim())) {
            setError("Ingresa un correo válido.");
            return;
        }

        if (!telefonoValido(datos.telefono)) {
            setError("El teléfono debe tener 9 dígitos.");
            return;
        }

        if (!rutValido(datos.rut)) {
            setError("Ingresa un RUT válido.");
            return;
        }

        if (
            !datos.entrada ||
            !datos.salida ||
            datos.entrada < hoy() ||
            datos.salida <= datos.entrada
        ) {
            setError("Selecciona fechas válidas.");
            return;
        }

        if (
            !Number.isInteger(Number(datos.huespedes)) ||
            Number(datos.huespedes) < 1
        ) {
            setError("Ingresa una cantidad válida de huéspedes.");
            return;
        }

        if (!hab) {
            setError("Selecciona una habitación disponible.");
            return;
        }

        if (Number(datos.huespedes) > hab.capacidad) {
            setError("La habitación no tiene capacidad suficiente.");
            return;
        }

        if (!datos.condiciones) {
            setError("Debes aceptar los términos y condiciones.");
            return;
        }

        const nueva = {
            nombre: datos.nombre.trim(),
            apellido: datos.apellido.trim(),
            email: datos.email.trim(),
            telefono: datos.telefono.replace(/\s/g, ""),
            rut: normalizarRut(datos.rut),
            entrada: datos.entrada,
            salida: datos.salida,
            huespedes: Number(datos.huespedes),
            habitacion: hab.codigo
        };

        setEnviando(true);

        try {

            const respuesta = await api(
                "/reservas",
                "POST",
                nueva
            );

            setReserva(respuesta);

        } catch (e) {

            setError(
                e.message || "No se pudo guardar la reserva."
            );

        } finally {

            setEnviando(false);

        }
    }

    return (
        <>
            <main className="hotel-reserva">

                <section className="reserva-banner">

                    <div className="container">

                        <span>TU PRÓXIMA EXPERIENCIA</span>

                        <h1>Reserva tu estadía</h1>

                        <p>
                            Estás a un paso de disfrutar
                            tu descanso frente al mar.
                        </p>

                    </div>

                </section>

                <div className="container reserva-contenido">

                    {!reserva && (

                        <form onSubmit={enviar}>

                            <div className="row g-4">

                                <div className="col-lg-8">

                                    <fieldset disabled={enviando}>

                                        <section className="reserva-panel">

                                            <h2>
                                                <i className="bi bi-person me-2"></i>
                                                Datos personales
                                            </h2>

                                            <p className="reserva-descripcion">

                                                {esCliente
                                                        ? "Utilizamos los datos personales registrados en tu cuenta."
                                                        : "Completa la información del titular de la reserva."}

                                                </p>

                                                {cargandoPerfil && (

                                                    <div className="alert alert-info">

                                                        <span className="spinner-border spinner-border-sm me-2"></span>

                                                        Cargando tus datos personales...

                                                    </div>

                                                )}

                                                {errorPerfil && (

                                                    <div className="alert alert-danger" role="alert">
                                                        {errorPerfil}
                                                    </div>

                                                )}

                                                {esCliente &&
                                                    !cargandoPerfil &&
                                                    !errorPerfil &&
                                                    (!datos.apellido || !datos.rut || !datos.telefono) && (

                                                        <div className="alert alert-warning">

                                                            Tu perfil está incompleto.

                                                            <a
                                                                href="/mi-cuenta"
                                                                className="alert-link ms-1"
                                                            >
                                                                Completar mis datos
                                                            </a>

                                                        </div>

                                                    )}

                                                {esCliente &&
                                                    !cargandoPerfil &&
                                                    !errorPerfil &&
                                                    datos.apellido &&
                                                    datos.rut &&
                                                    datos.telefono && (

                                                        <div className="alert alert-success">

                                                            <i className="bi bi-person-check me-2"></i>

                                                            Datos recuperados de tu cuenta.

                                                            <a
                                                                href="/mi-cuenta"
                                                                className="alert-link ms-1"
                                                            >
                                                                Editar perfil
                                                            </a>

                                                        </div>

                                                    )}

                                            <div className="row g-3">

                                                {[
                                                    ["nombre", "Nombre", "text", "given-name"],
                                                    ["apellido", "Apellido", "text", "family-name"],
                                                    ["email", "Correo electrónico", "email", "email"],
                                                    ["telefono", "Teléfono", "tel", "tel"],
                                                    ["rut", "RUT", "text", "off"]
                                                ].map(([campo, titulo, tipo, autocomplete]) => (

                                                    <div
                                                        className="col-md-6"
                                                        key={campo}
                                                    >

                                                        <label
                                                            className="form-label"
                                                            htmlFor={"res-" + campo}
                                                        >
                                                            {titulo}
                                                        </label>

                                                        <input
                                                            id={"res-" + campo}
                                                            className="form-control"
                                                            type={tipo}
                                                            value={datos[campo]}
                                                            autoComplete={autocomplete}
                                                            disabled={esCliente || cargandoPerfil}
                                                            onChange={e =>
                                                                set(campo, e.target.value)
                                                            }
                                                            required
                                                        />

                                                        {campo === "rut" && (
                                                            <div className="form-text">
                                                                Ejemplo: 12345678-9
                                                            </div>
                                                        )}

                                                        {campo === "telefono" && (
                                                            <div className="form-text">
                                                                Ingresa 9 dígitos.
                                                            </div>
                                                        )}

                                                    </div>

                                                ))}

                                            </div>

                                        </section>

                                        <section className="reserva-panel">

                                            <h2>
                                                <i className="bi bi-calendar-check me-2"></i>
                                                Datos de estadía
                                            </h2>

                                            <p className="reserva-descripcion">
                                                Selecciona las fechas y el
                                                alojamiento de tu preferencia.
                                            </p>

                                            <div className="row g-3">

                                                <div className="col-md-6">

                                                    <label
                                                        htmlFor="res-entrada"
                                                        className="form-label"
                                                    >
                                                        Fecha de entrada
                                                    </label>

                                                    <input
                                                        id="res-entrada"
                                                        type="date"
                                                        min={hoy()}
                                                        className="form-control"
                                                        value={datos.entrada}
                                                        onChange={e =>
                                                            set("entrada", e.target.value)
                                                        }
                                                        required
                                                    />

                                                </div>

                                                <div className="col-md-6">

                                                    <label
                                                        htmlFor="res-salida"
                                                        className="form-label"
                                                    >
                                                        Fecha de salida
                                                    </label>

                                                    <input
                                                        id="res-salida"
                                                        type="date"
                                                        min={datos.entrada || hoy()}
                                                        className="form-control"
                                                        value={datos.salida}
                                                        onChange={e =>
                                                            set("salida", e.target.value)
                                                        }
                                                        required
                                                    />

                                                </div>

                                                <div className="col-md-6">

                                                    <label
                                                        htmlFor="res-huespedes"
                                                        className="form-label"
                                                    >
                                                        Cantidad de huéspedes
                                                    </label>

                                                    <select
                                                        id="res-huespedes"
                                                        className="form-select"
                                                        value={datos.huespedes}
                                                        onChange={e =>
                                                            set("huespedes", e.target.value)
                                                        }
                                                        required
                                                    >

                                                        <option value="">
                                                            Seleccionar
                                                        </option>

                                                        {[1, 2, 3, 4, 5].map(numero => (

                                                            <option
                                                                key={numero}
                                                                value={numero}
                                                            >
                                                                {numero} {numero === 1
                                                                    ? "huésped"
                                                                    : "huéspedes"}
                                                            </option>

                                                        ))}

                                                    </select>

                                                </div>

                                                <div className="col-md-6">

                                                    <label
                                                        htmlFor="res-habitacion"
                                                        className="form-label"
                                                    >
                                                        {esCliente
                                                            ? "Categoría de habitación"
                                                            : "Seleccionar habitación"}
                                                    </label>

                                                    {esCliente ? (

                                                        <select
                                                            id="res-habitacion"
                                                            className="form-select"
                                                            value={grupoSeleccionado?.id || ""}
                                                            onChange={e =>
                                                                seleccionarCategoria(e.target.value)
                                                            }
                                                            disabled={buscando}
                                                            required
                                                        >

                                                            <option value="">
                                                                {buscando
                                                                    ? "Buscando disponibilidad..."
                                                                    : "Seleccionar categoría"}
                                                            </option>

                                                            {grupos.map(grupo => (

                                                                <option
                                                                    key={grupo.id}
                                                                    value={grupo.id}
                                                                >
                                                                    {grupo.categoria}
                                                                    {" — "}
                                                                    {moneda(grupo.precio)}/noche
                                                                </option>

                                                            ))}

                                                        </select>

                                                    ) : (

                                                        <select
                                                            id="res-habitacion"
                                                            className="form-select"
                                                            value={datos.habitacion}
                                                            onChange={e =>
                                                                set("habitacion", e.target.value)
                                                            }
                                                            disabled={buscando}
                                                            required
                                                        >

                                                            <option value="">
                                                                {buscando
                                                                    ? "Buscando habitaciones..."
                                                                    : "Seleccionar habitación"}
                                                            </option>

                                                            {opciones.map(h => (

                                                                <option
                                                                    key={h.codigo}
                                                                    value={h.clave}
                                                                >
                                                                    {h.nombre}
                                                                    {" — "}
                                                                    {moneda(h.precio)}/noche
                                                                </option>

                                                            ))}

                                                        </select>

                                                    )}

                                                </div>

                                            </div>

                                            {buscando && (

                                                <p className="mt-3 mb-0">
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Consultando disponibilidad...
                                                </p>

                                            )}

                                            {errorDisponibilidad && (

                                                <div
                                                    className="alert alert-danger mt-3 mb-0"
                                                    role="alert"
                                                >
                                                    {errorDisponibilidad}
                                                </div>

                                            )}

                                            {!buscando &&
                                                !errorDisponibilidad &&
                                                datos.entrada >= hoy() &&
                                                datos.salida > datos.entrada &&
                                                Number(datos.huespedes) > 0 &&
                                                opciones.length === 0 && (

                                                    <div className="alert alert-warning mt-3 mb-0">
                                                        No hay habitaciones disponibles
                                                        para las fechas seleccionadas.
                                                    </div>

                                                )}

                                        </section>

                                        <section className="reserva-panel">

                                            <div className="form-check">

                                                <input
                                                    id="condiciones"
                                                    type="checkbox"
                                                    className="form-check-input"
                                                    checked={datos.condiciones}
                                                    onChange={e =>
                                                        set("condiciones", e.target.checked)
                                                    }
                                                    required
                                                />

                                                <label
                                                    htmlFor="condiciones"
                                                    className="form-check-label"
                                                >
                                                    Acepto los términos y condiciones.
                                                </label>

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
                                                className="btn btn-dorado mt-4"
                                                disabled={
                                                    enviando ||
                                                    buscando ||
                                                    cargandoPerfil ||
                                                    !!errorPerfil ||
                                                    !hab ||
                                                    (esCliente && (
                                                        !datos.nombre ||
                                                        !datos.apellido ||
                                                        !rutValido(datos.rut) ||
                                                        !telefonoValido(datos.telefono)
                                                    ))
                                                }
                                            >

                                                <i className="bi bi-check-circle me-2"></i>

                                                {enviando
                                                    ? "Guardando reserva..."
                                                    : "Solicitar reserva"}

                                            </button>

                                        </section>

                                    </fieldset>

                                </div>

                                <div className="col-lg-4">

                                    <aside className="reserva-resumen">

                                        <img
                                            src={hab
                                                ? imagenHabitacion(categoria)
                                                : "/images/portada.webp"}
                                            alt={categoria || "Hotel Descanso Total"}
                                        />

                                        <div className="reserva-resumen-body">

                                            <span>RESUMEN DE TU RESERVA</span>

                                            <h2>Tu estadía</h2>

                                            <h3>
                                                {hab
                                                    ? esCliente
                                                        ? categoria
                                                        : hab.nombre
                                                    : "Selecciona tu habitación"}
                                            </h3>

                                            <hr />

                                            <div className="reserva-dato">
                                                <span>Entrada</span>
                                                <strong>
                                                    {fecha(datos.entrada) || "Por definir"}
                                                </strong>
                                            </div>

                                            <div className="reserva-dato">
                                                <span>Salida</span>
                                                <strong>
                                                    {fecha(datos.salida) || "Por definir"}
                                                </strong>
                                            </div>

                                            <div className="reserva-dato">
                                                <span>Huéspedes</span>
                                                <strong>{datos.huespedes || 0}</strong>
                                            </div>

                                            <div className="reserva-dato">
                                                <span>Noches</span>
                                                <strong>{noches}</strong>
                                            </div>

                                            {hab && (

                                                <div className="reserva-dato">
                                                    <span>Precio por noche</span>
                                                    <strong>{moneda(hab.precio)}</strong>
                                                </div>

                                            )}

                                            <hr />

                                            <div className="reserva-total">

                                                <span>Total estimado</span>

                                                <strong>
                                                    {hab
                                                        ? moneda(hab.precio * noches)
                                                        : "Por definir"}
                                                </strong>

                                            </div>

                                            <p className="reserva-nota">
                                                La reserva está sujeta a
                                                confirmación y disponibilidad.
                                            </p>

                                        </div>

                                    </aside>

                                </div>

                            </div>

                        </form>

                    )}

                    {reserva && (

                        <section
                            className="reserva-confirmacion"
                            aria-live="polite"
                        >

                            <div className="reserva-confirmacion-icono">
                                <i className="bi bi-check-lg"></i>
                            </div>

                            <span className="reserva-confirmacion-etiqueta">
                                SOLICITUD REGISTRADA
                            </span>

                            <h2>¡Gracias por elegir Descanso Total!</h2>

                            <p>
                                Tu solicitud de reserva fue
                                registrada correctamente.
                            </p>

                            <div className="reserva-codigo">

                                <span>Código de reserva</span>

                                <strong>{reserva.codigo}</strong>

                            </div>

                            <div className="reserva-confirmacion-detalle">

                                {[
                                    ["Huésped", reserva.nombre + " " + reserva.apellido],
                                    ["Habitación", esCliente
                                        ? categoriaHabitacion(reserva.habitacion)
                                        : reserva.habitacion],
                                    ["Entrada", fecha(reserva.entrada)],
                                    ["Salida", fecha(reserva.salida)],
                                    ["Huéspedes", reserva.huespedes],
                                    ["Noches", reserva.noches],
                                    ["Estado", reserva.estado],
                                    ["Total", moneda(reserva.total)]
                                ].map(([titulo, valor]) => (

                                    <div
                                        className="reserva-dato"
                                        key={titulo}
                                    >
                                        <span>{titulo}</span>
                                        <strong>{valor}</strong>
                                    </div>

                                ))}

                            </div>

                            <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">

                                <a
                                    href={
                                        "/rf03-estado-de-reserva?codigo=" +
                                        encodeURIComponent(reserva.codigo)
                                    }
                                    className="btn btn-dorado"
                                >
                                    Ver detalle de reserva
                                </a>

                                <a
                                    href={esCliente
                                        ? "/mis-reservas"
                                        : "/rf06-gestionar-reservas"}
                                    className="btn btn-outline-primary"
                                >
                                    {esCliente
                                        ? "Mis reservas"
                                        : "Gestionar reservas"}
                                </a>

                            </div>

                        </section>

                    )}

                </div>

            </main>

            <footer className="hotel-footer">

                <div className="container">

                    <div className="row g-4 align-items-center">

                        <div className="col-md-6">

                            <img
                                src="/images/logo-dt.svg"
                                alt="Hotel Descanso Total"
                                width="260"
                            />

                        </div>

                        <div className="col-md-6 text-md-end">

                            <a href="/contacto#informacion-contacto">
                                <i className="bi bi-envelope me-2"></i>
                                Información de contacto
                            </a>

                        </div>

                    </div>

                    <hr />

                    <p className="text-center mb-0">
                        © 2026 Hotel Descanso Total · Viña del Mar, Chile
                    </p>

                </div>

            </footer>
        </>
    );
}