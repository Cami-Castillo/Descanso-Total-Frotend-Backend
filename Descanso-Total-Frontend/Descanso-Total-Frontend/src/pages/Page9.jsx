import React, { useEffect, useState } from "react";
import { api, detalle } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const formatoFecha = valor =>
    valor
        ? valor.substring(0, 10).split("-").reverse().join("-")
        : "-";

const hoy = () => {

    const fecha = new Date();

    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
};

export default function Page9() {

    const params = new URLSearchParams(window.location.search);

    const [codigo, setCodigo] = useState(
        params.get("codigo") || ""
    );

    const [reserva, setReserva] = useState(null);
    const [pagos, setPagos] = useState(null);
    const [habitacion, setHabitacion] = useState(null);

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [ocupado, setOcupado] = useState(false);

    async function buscar(valor) {

        setReserva(null);
        setPagos(null);
        setHabitacion(null);
        setMensaje("");
        setError("");

        if (!valor.trim()) {
            setError("Ingresa el código de reserva.");
            return;
        }

        setOcupado(true);

        try {

            const encontrada = await detalle(valor.trim());

            const [estadoPago, habitaciones] = await Promise.all([

                api(
                    "/reservas/" +
                    encodeURIComponent(encontrada.codigo) +
                    "/pagos"
                ),

                api("/habitaciones")
            ]);

            const cuarto = habitaciones.find(
                h => h.nombre === encontrada.habitacion
            );

            setReserva(encontrada);
            setPagos(estadoPago);
            setHabitacion(cuarto || null);

        } catch (e) {

            setError(e.message);

        } finally {

            setOcupado(false);
        }
    }

    useEffect(() => {

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = "/styles/RF07-Check-in-estilos.css";

        document.head.appendChild(link);

        if (codigo) {
            buscar(codigo);
        }

        return () => link.remove();

    }, []);

    const confirmada =
        reserva?.estado === "Confirmada";

    const pagada =
        pagos !== null && pagos.saldo === 0;

    const fechaValida =
        reserva &&
        hoy() >= reserva.entrada &&
        hoy() < reserva.salida;

    const habitacionLista =
        habitacion?.estado === "Disponible" &&
        habitacion?.limpieza === "Completada";

    const puedeRegistrar =
        confirmada &&
        pagada &&
        fechaValida &&
        habitacionLista;

    async function registrarCheckin() {

        if (!puedeRegistrar || ocupado) {
            return;
        }

        if (!window.confirm(
            "¿Deseas registrar el ingreso del huésped?"
        )) {
            return;
        }

        setOcupado(true);
        setError("");
        setMensaje("");

        try {

            const actualizada = await api(

                "/reservas/" +
                encodeURIComponent(reserva.codigo) +
                "/estado/check-in",

                "PUT"
            );

            setReserva(actualizada);

            setHabitacion(anterior => ({
                ...anterior,
                estado: "Ocupada"
            }));

            setMensaje(
                "Check-in registrado correctamente. La habitación ahora está ocupada."
            );

        } catch (e) {

            setError(e.message);

        } finally {

            setOcupado(false);
        }
    }

    const validaciones = [
        [
            "Reserva confirmada",
            confirmada,
            confirmada
                ? "La reserva está autorizada."
                : "La reserva debe estar confirmada."
        ],
        [
            "Pago completo",
            pagada,
            pagada
                ? "No existen saldos pendientes."
                : "El huésped debe completar el pago."
        ],
        [
            "Fecha de ingreso válida",
            fechaValida,
            fechaValida
                ? "La fecha permite registrar el ingreso."
                : "La fecha actual está fuera del período de estadía."
        ],
        [
            "Habitación lista",
            habitacionLista,
            habitacionLista
                ? "Disponible y con limpieza completada."
                : "La habitación debe estar disponible y limpia."
        ]
    ];

    return (
        <main className="hotel-checkin">

            <section className="checkin-banner">

                <div className="container-fluid px-lg-5">

                    <span>PORTAL DEL PERSONAL · RECEPCIÓN</span>

                    <h1>Check-in</h1>

                    <p>
                        Valida la reserva y registra
                        el ingreso del huésped.
                    </p>

                </div>

            </section>

            <div className="container-fluid px-lg-5 checkin-contenido">

                <section className="checkin-panel mb-4">

                    <form
                        className="row g-3 align-items-end"
                        onSubmit={e => {

                            e.preventDefault();

                            if (!ocupado) {
                                buscar(codigo);
                            }

                        }}
                    >

                        <div className="col-md-8">

                            <label
                                htmlFor="codigoCheckin"
                                className="form-label"
                            >
                                Código de reserva
                            </label>

                            <div className="input-group">

                                <span className="input-group-text">

                                    <i className="bi bi-search"></i>

                                </span>

                                <input
                                    id="codigoCheckin"
                                    className="form-control"
                                    value={codigo}
                                    placeholder="DT-XXXXXXXX"
                                    onChange={e => {

                                        setCodigo(e.target.value);
                                        setReserva(null);
                                        setPagos(null);
                                        setHabitacion(null);
                                        setError("");
                                        setMensaje("");

                                    }}
                                    disabled={ocupado}
                                    required
                                />

                            </div>

                        </div>

                        <div className="col-md-4">

                            <button
                                type="submit"
                                className="btn btn-dorado w-100"
                                disabled={ocupado}
                            >

                                <i className="bi bi-search me-2"></i>

                                {ocupado
                                    ? "Procesando..."
                                    : "Buscar reserva"}

                            </button>

                        </div>

                    </form>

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

                        <i className="bi bi-check-circle me-2"></i>

                        {mensaje}

                    </div>

                )}

                {!reserva && !ocupado && !error && (

                    <section className="checkin-panel checkin-vacio">

                        <i className="bi bi-door-open"></i>

                        <h2>Registrar ingreso</h2>

                        <p>
                            Consulta una reserva para verificar
                            los requisitos de check-in.
                        </p>

                    </section>

                )}

                {reserva && (

                    <div className="row g-4">

                        <div className="col-lg-6">

                            <section className="checkin-panel h-100">

                                <h2>

                                    <i className="bi bi-person me-2"></i>

                                    Datos de la reserva

                                </h2>

                                <div className="checkin-codigo">

                                    <span>Código de reserva</span>

                                    <strong>{reserva.codigo}</strong>

                                </div>

                                {[
                                    ["Huésped", reserva.nombre + " " + reserva.apellido],
                                    ["RUT", reserva.rut],
                                    ["Habitación", reserva.habitacion],
                                    ["Código de habitación", habitacion?.codigo || "No disponible"],
                                    ["Entrada", formatoFecha(reserva.entrada)],
                                    ["Salida", formatoFecha(reserva.salida)],
                                    ["Huéspedes", reserva.huespedes],
                                    ["Estado de reserva", reserva.estado]
                                ].map(([titulo, valor]) => (

                                    <div
                                        className="checkin-dato"
                                        key={titulo}
                                    >

                                        <span>{titulo}</span>

                                        <strong>{valor}</strong>

                                    </div>

                                ))}

                                <div className="checkin-habitacion">

                                    <h3>

                                        <i className="bi bi-door-closed me-2"></i>

                                        Estado de habitación

                                    </h3>

                                    <div className="checkin-dato">

                                        <span>Disponibilidad</span>

                                        <strong>

                                            {habitacion?.estado ||
                                                "No disponible"}

                                        </strong>

                                    </div>

                                    <div className="checkin-dato">

                                        <span>Limpieza</span>

                                        <strong>

                                            {habitacion?.limpieza ||
                                                "No disponible"}

                                        </strong>

                                    </div>

                                </div>

                            </section>

                        </div>

                        <div className="col-lg-6">

                            <section className="checkin-panel checkin-validacion h-100">

                                <h2>

                                    <i className="bi bi-clipboard-check me-2"></i>

                                    Validación de ingreso

                                </h2>

                                {reserva.estado === "Check-in" ? (

                                    <div className="checkin-exito">

                                        <i className="bi bi-check-circle-fill"></i>

                                        <h3>Check-in registrado</h3>

                                        <p>

                                            El huésped ya tiene registrado
                                            su ingreso al hotel.

                                        </p>

                                        <a
                                            href="/rf06-gestionar-reservas"
                                            className="btn btn-outline-primary"
                                        >

                                            Volver a gestión de reservas

                                        </a>

                                    </div>

                                ) : (

                                    <>

                                        {validaciones.map(
                                            ([titulo, valido, descripcion]) => (

                                                <div
                                                    className={
                                                        "checkin-requisito " +
                                                        (valido
                                                            ? "checkin-valido"
                                                            : "checkin-invalido")
                                                    }
                                                    key={titulo}
                                                >

                                                    <i className={
                                                        valido
                                                            ? "bi bi-check-circle-fill"
                                                            : "bi bi-x-circle-fill"
                                                    }></i>

                                                    <div>

                                                        <strong>{titulo}</strong>

                                                        <small>
                                                            {descripcion}
                                                        </small>

                                                    </div>

                                                </div>

                                            )
                                        )}

                                        <div className="checkin-finanzas">

                                            <div className="checkin-dato">

                                                <span>Total reserva</span>

                                                <strong>

                                                    {moneda(pagos?.total)}

                                                </strong>

                                            </div>

                                            <div className="checkin-dato">

                                                <span>Monto pagado neto</span>

                                                <strong className="text-success">

                                                    {moneda(pagos?.pagado)}

                                                </strong>

                                            </div>

                                            <div className="checkin-saldo">

                                                <span>Saldo pendiente</span>

                                                <strong className={
                                                    pagada
                                                        ? "text-success"
                                                        : "text-danger"
                                                }>

                                                    {moneda(pagos?.saldo)}

                                                </strong>

                                            </div>

                                        </div>

                                        {pagos?.saldo > 0 && (

                                            <a
                                                href={
                                                    "/rf03-estado-de-reserva?codigo=" +
                                                    encodeURIComponent(reserva.codigo)
                                                }
                                                className="btn btn-outline-primary w-100 mt-3"
                                            >

                                                <i className="bi bi-credit-card me-2"></i>

                                                Ver detalle y pagos

                                            </a>

                                        )}

                                        {puedeRegistrar ? (

                                            <div className="alert alert-success mt-3">

                                                Todos los requisitos
                                                de ingreso se cumplen.

                                            </div>

                                        ) : (

                                            <div className="alert alert-warning mt-3">

                                                Debes cumplir todos los
                                                requisitos antes de registrar
                                                el check-in.

                                            </div>

                                        )}

                                        <button
                                            type="button"
                                            className="btn btn-dorado w-100"
                                            onClick={registrarCheckin}
                                            disabled={
                                                ocupado ||
                                                !puedeRegistrar
                                            }
                                        >

                                            <i className="bi bi-box-arrow-in-right me-2"></i>

                                            {ocupado
                                                ? "Procesando..."
                                                : "Registrar check-in"}

                                        </button>

                                    </>

                                )}

                            </section>

                        </div>

                    </div>

                )}

                <a
                    href="/rf06-gestionar-reservas"
                    className="btn btn-outline-primary mt-4"
                >

                    <i className="bi bi-arrow-left me-2"></i>

                    Volver a reservas

                </a>

            </div>

        </main>
    );
}