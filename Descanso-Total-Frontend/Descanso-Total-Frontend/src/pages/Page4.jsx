import React, { useState, useEffect } from "react";
import { api, disponibilidad } from "../services/api";
import "../styles-reserva.css";

const moneda = numero =>
    "$" + Number(numero ?? 0).toLocaleString("es-CL");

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
    const [reserva, setReserva] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [buscando, setBuscando] = useState(false);
    const [opciones, setOpciones] = useState([]);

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

        let activo = true;

        setOpciones([]);
        setBuscando(false);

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
                    }
                })
                .catch(e => {

                    if (activo) {

                        setError(e.message);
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

    const hab = opciones.find(
        h => h.clave === datos.habitacion
    );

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

    async function enviar(e) {

        e.preventDefault();

        if (enviando || reserva || buscando) {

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

        if (!/^\d{9}$/.test(datos.telefono.replace(/\s/g, ""))) {

            setError("El teléfono debe tener 9 dígitos.");

            return;
        }

        if (!/^\d{7,8}-[0-9kK]$/.test(datos.rut.trim())) {

            setError("Ingresa el RUT con formato 12345678-9.");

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
            rut: datos.rut.trim(),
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

            <main className="container py-4">

                <h1>Reserva tu estadía</h1>

                <p>
                    Completa tus datos y selecciona una habitación
                    disponible en Hotel Descanso Total.
                </p>

                {!reserva && (

                    <form
                        onSubmit={enviar}
                        className="row g-3"
                    >

                        <h2>Datos de contacto</h2>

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
                                    className={
                                        "form-control" +
                                        (
                                            campo === "email" && esCliente
                                                ? " bg-body-secondary"
                                                : ""
                                        )
                                    }
                                    type={tipo}
                                    value={datos[campo]}
                                    autoComplete={autocomplete}
                                    disabled={
                                        campo === "email" && esCliente
                                    }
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

                        <h2 className="mt-4">
                            Datos de estadía
                        </h2>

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

                            <input
                                id="res-huespedes"
                                type="number"
                                min="1"
                                step="1"
                                className="form-control"
                                value={datos.huespedes}
                                onChange={e =>
                                    set("huespedes", e.target.value)
                                }
                                required
                            />

                        </div>

                        <div className="col-md-6">

                            <label
                                htmlFor="res-habitacion"
                                className="form-label"
                            >
                                Seleccionar habitación
                            </label>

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
                                        : "Seleccione habitación disponible"}
                                </option>

                                {opciones.map(h => (

                                    <option
                                        value={h.clave}
                                        key={h.codigo}
                                    >
                                        {h.nombre} ({h.capacidad} pers.) —
                                        {" "}{moneda(h.precio)}/noche
                                    </option>

                                ))}

                            </select>

                            <div className="form-text">
                                Se muestran habitaciones disponibles
                                para las fechas seleccionadas.
                            </div>

                        </div>

                        {!buscando &&
                            datos.entrada &&
                            datos.salida > datos.entrada &&
                            opciones.length === 0 && (

                                <div className="col-12">

                                    <div className="alert alert-warning">
                                        No hay habitaciones disponibles
                                        para las fechas y cantidad de
                                        huéspedes seleccionadas.
                                    </div>

                                </div>
                            )}

                        {hab && noches > 0 && (

                            <div className="col-12">

                                <div className="card shadow-sm">

                                    <div className="card-body">

                                        <h4>Resumen de estadía</h4>

                                        <p>
                                            Habitación: {hab.nombre}
                                        </p>

                                        <p>
                                            Noches: {noches}
                                        </p>

                                        <p>
                                            Precio por noche:
                                            {" "}{moneda(hab.precio)}
                                        </p>

                                        <hr />

                                        <div className="d-flex justify-content-between">

                                            <strong>
                                                Total estimado
                                            </strong>

                                            <strong className="text-primary">
                                                {moneda(noches * hab.precio)}
                                            </strong>

                                        </div>

                                    </div>

                                </div>

                            </div>
                        )}

                        <div className="col-12">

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

                        </div>

                        {error && (

                            <div className="col-12">

                                <div
                                    className="alert alert-danger"
                                    role="alert"
                                >
                                    {error}
                                </div>

                            </div>
                        )}

                        <div className="col-12">

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={enviando || buscando}
                            >
                                {enviando
                                    ? "Guardando..."
                                    : "Solicitar reserva"}
                            </button>

                        </div>

                    </form>
                )}

                {reserva && (

                    <section
                        className="card shadow-sm mt-4"
                        aria-live="polite"
                    >

                        <div className="card-body p-4">

                            <div className="alert alert-success">

                                <h3>
                                    <i className="bi bi-check-circle me-2"></i>
                                    ¡Reserva solicitada!
                                </h3>

                                Tu solicitud fue registrada correctamente.

                            </div>

                            <p>
                                <strong>Código: </strong>
                                {reserva.codigo}
                            </p>

                            <p>
                                <strong>Huésped: </strong>
                                {reserva.nombre} {reserva.apellido}
                            </p>

                            <p>
                                <strong>Habitación: </strong>
                                {reserva.habitacion}
                            </p>

                            <p>
                                <strong>Entrada: </strong>
                                {reserva.entrada}
                            </p>

                            <p>
                                <strong>Salida: </strong>
                                {reserva.salida}
                            </p>

                            <p>
                                <strong>Huéspedes: </strong>
                                {reserva.huespedes}
                            </p>

                            <p>
                                <strong>Noches: </strong>
                                {reserva.noches}
                            </p>

                            <p>
                                <strong>Estado: </strong>
                                {reserva.estado}
                            </p>

                            <hr />

                            <h4>
                                Total: {moneda(reserva.total)}
                            </h4>

                            <div className="d-flex flex-wrap gap-2 mt-4">

                                <a
                                    href={
                                        "/rf03-estado-de-reserva?codigo=" +
                                        encodeURIComponent(reserva.codigo)
                                    }
                                    className="btn btn-primary"
                                >
                                    Ver detalle de reserva
                                </a>

                                <a
                                    href={
                                        esCliente
                                            ? "/mis-reservas"
                                            : "/rf06-gestionar-reservas"
                                    }
                                    className="btn btn-outline-secondary"
                                >
                                    {esCliente
                                        ? "Mis reservas"
                                        : "Gestionar reservas"}
                                </a>

                            </div>

                        </div>

                    </section>
                )}

            </main>

            <footer className="text-center py-4 mt-5 border-top">

                <p className="mb-0">
                    © 2026 Hotel Descanso Total · Viña del Mar, Chile
                </p>

            </footer>

        </>
    );
}