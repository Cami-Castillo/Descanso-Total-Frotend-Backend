import React, { useState, useEffect } from "react";
import { api, detalle } from "../services/api";
import {
    categoriaHabitacion,
    imagenHabitacion
} from "../utils/habitaciones";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const fecha = valor =>
    valor
        ? valor.substring(0, 10).split("-").reverse().join("-")
        : "";

export default function Page7({ user }) {

    const params = new URLSearchParams(window.location.search);

    const esCliente = user?.rol === "CLIENTE";

    const [codigo, setCodigo] = useState(
        params.get("codigo") || ""
    );

    const [reserva, setReserva] = useState(null);
    const [pagos, setPagos] = useState(null);

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);
    const [confirmacion, setConfirmacion] = useState(false);

    function ruta(codigoReserva) {

        return "/reservas/" +
            encodeURIComponent(codigoReserva);
    }

    async function buscar(valor) {

        setReserva(null);
        setPagos(null);
        setError("");
        setMensaje("");
        setConfirmacion(false);

        if (!valor.trim()) {

            setError("Ingresa el código de reserva.");
            return;
        }

        setCargando(true);

        try {

            const encontrada = await detalle(valor);

            const estadoPago = await api(
                ruta(encontrada.codigo) + "/pagos"
            );

            setReserva(encontrada);
            setPagos(estadoPago);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = "/styles/RF05-Cancelar reserva-estilos.css";

        document.head.appendChild(link);

        if (codigo) {
            buscar(codigo);
        }

        return () => link.remove();

    }, []);

    const puedeCancelar =
        reserva &&
        pagos &&
        ["Solicitada", "Confirmada"].includes(
            reserva.estado
        );

    const devolucionEstimada = Math.max(
        0,
        Number(pagos?.pagado || 0)
    );

    const totalDevuelto = (pagos?.movimientos || [])
        .filter(pago => pago.tipo === "DEVOLUCION")
        .reduce(
            (total, pago) => total + Number(pago.monto),
            0
        );

    const categoria = reserva
        ? categoriaHabitacion(reserva.habitacion)
        : "";

    async function consultar(e) {

        e.preventDefault();

        if (!cargando) {
            await buscar(codigo);
        }
    }

    async function cancelar() {

        if (
            !puedeCancelar ||
            !confirmacion ||
            cargando
        ) {
            return;
        }

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            const cancelada = await api(
                ruta(reserva.codigo),
                "DELETE"
            );

            setReserva(cancelada);
            setConfirmacion(false);
            setPagos(null);

            setMensaje(
                "La reserva fue cancelada correctamente."
            );

            try {

                const estadoPago = await api(
                    ruta(cancelada.codigo) + "/pagos"
                );

                setPagos(estadoPago);

            } catch {

                setError(
                    "La reserva fue cancelada, pero no se pudo consultar el historial de pagos. Vuelve a consultar la reserva."
                );
            }

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    function enlaceDetalle() {

        return "/rf03-estado-de-reserva?codigo=" +
            encodeURIComponent(reserva.codigo);
    }

    function claseEstado(estado) {

        const clases = {
            Solicitada: "cancelacion-solicitada",
            Confirmada: "cancelacion-confirmada",
            "Check-in": "cancelacion-checkin",
            "Check-out": "cancelacion-checkout",
            Cancelada: "cancelacion-cancelada"
        };

        return clases[estado] || "";
    }

    return (
        <main className="hotel-cancelacion">

            <section className="cancelacion-banner">

                <span>GESTIONA TU ESTADÍA</span>

                <h1>Cancelar reserva</h1>

                <p>
                    Consulta la información antes de
                    cancelar tu estadía.
                </p>

            </section>

            <div className="container cancelacion-contenido">

                <section className="cancelacion-panel">

                    <form
                        onSubmit={consultar}
                        className="row g-3 align-items-end"
                    >

                        <div className="col-md-8">

                            <label
                                htmlFor="buscarCancelar"
                                className="form-label"
                            >
                                Código de reserva
                            </label>

                            <input
                                id="buscarCancelar"
                                className="form-control"
                                value={codigo}
                                placeholder="DT-XXXXXXXX"
                                onChange={e => {

                                    setCodigo(e.target.value);
                                    setReserva(null);
                                    setPagos(null);
                                    setError("");
                                    setMensaje("");
                                    setConfirmacion(false);

                                }}
                                disabled={cargando}
                                required
                            />

                        </div>

                        <div className="col-md-4">

                            <button
                                type="submit"
                                className="btn btn-dorado w-100"
                                disabled={cargando}
                            >

                                <i className="bi bi-search me-2"></i>

                                {cargando
                                    ? "Procesando..."
                                    : "Buscar reserva"}

                            </button>

                        </div>

                    </form>

                </section>

                {error && (

                    <div className="alert alert-danger" role="alert">

                        {error}

                    </div>

                )}

                {!reserva && !error && !cargando && (

                    <section className="cancelacion-panel cancelacion-vacio">

                        <i className="bi bi-calendar-x"></i>

                        <h2>Consulta tu reserva</h2>

                        <p>
                            Ingresa el código de la reserva
                            que deseas consultar.
                        </p>

                    </section>

                )}

                {reserva?.estado === "Cancelada" && (

                    <section
                        className="cancelacion-exito"
                        aria-live="polite"
                    >

                        <div className="cancelacion-exito-icono">

                            <i className="bi bi-check-lg"></i>

                        </div>

                        <span>RESERVA CANCELADA</span>

                        <h2>

                            {mensaje
                                ? "Cancelación realizada correctamente"
                                : "Esta reserva se encuentra cancelada"}

                        </h2>

                        <p>
                            La reserva ya no se encuentra activa.
                        </p>

                        <div className="cancelacion-codigo">

                            <span>Código de reserva</span>

                            <strong>{reserva.codigo}</strong>

                        </div>

                        {pagos && (

                            <div className="cancelacion-devolucion">

                                <span>
                                    Total de devoluciones registradas
                                </span>

                                <strong>
                                    {moneda(totalDevuelto)}
                                </strong>

                                <p>

                                    {totalDevuelto > 0
                                        ? "La devolución fue registrada de forma simulada."
                                        : "No existen devoluciones registradas para esta reserva."}

                                </p>

                            </div>

                        )}

                        <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">

                            <a
                                href={enlaceDetalle()}
                                className="btn btn-outline-primary"
                            >
                                Ver detalle de reserva
                            </a>

                            {esCliente && (

                                <a
                                    href="/rf01-disponibilidad"
                                    className="btn btn-dorado"
                                >
                                    Realizar nueva reserva
                                </a>

                            )}

                        </div>

                    </section>

                )}

                {reserva && reserva.estado !== "Cancelada" && (

                    <div className="row g-4">

                        <div className="col-lg-7">

                            <section className="cancelacion-alojamiento">

                                <img
                                    src={imagenHabitacion(categoria)}
                                    alt={categoria}
                                    onError={e => {
                                        if (!e.currentTarget.src.endsWith(
                                            "/images/portada.webp"
                                        )) {
                                            e.currentTarget.src =
                                                "/images/portada.webp";
                                        }
                                    }}
                                />

                                <div className="cancelacion-alojamiento-body">

                                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">

                                        <h2 className="mb-0">

                                            {esCliente
                                                ? categoria
                                                : reserva.habitacion}

                                        </h2>

                                        <span className={
                                            "cancelacion-estado " +
                                            claseEstado(reserva.estado)
                                        }>

                                            {reserva.estado}

                                        </span>

                                    </div>

                                    <div className="cancelacion-codigo">

                                        <span>Código de reserva</span>

                                        <strong>{reserva.codigo}</strong>

                                    </div>

                                    {[
                                        ["Titular", reserva.nombre + " " + reserva.apellido],
                                        ["Entrada", fecha(reserva.entrada)],
                                        ["Salida", fecha(reserva.salida)],
                                        ["Huéspedes", reserva.huespedes],
                                        ["Noches", reserva.noches],
                                        ["Alojamiento", moneda(reserva.precio * reserva.noches)],
                                        ["Servicios adicionales", moneda(reserva.totalServicios)]
                                    ].map(([titulo, valor]) => (

                                        <div
                                            className="cancelacion-dato"
                                            key={titulo}
                                        >

                                            <span>{titulo}</span>

                                            <strong>{valor}</strong>

                                        </div>

                                    ))}

                                </div>

                            </section>

                        </div>

                        <div className="col-lg-5">

                            <aside className="cancelacion-panel cancelacion-resumen">

                                <span className="cancelacion-etiqueta">
                                    INFORMACIÓN FINANCIERA
                                </span>

                                <h2>Resumen de cancelación</h2>

                                {pagos && (

                                    <>

                                        <div className="cancelacion-dato">

                                            <span>Total de reserva</span>

                                            <strong>
                                                {moneda(pagos.total)}
                                            </strong>

                                        </div>

                                        <div className="cancelacion-dato">

                                            <span>Monto pagado neto</span>

                                            <strong>
                                                {moneda(pagos.pagado)}
                                            </strong>

                                        </div>

                                        <div className="cancelacion-dato">

                                            <span>Saldo pendiente</span>

                                            <strong>
                                                {moneda(pagos.saldo)}
                                            </strong>

                                        </div>

                                    </>

                                )}

                                {puedeCancelar ? (

                                    <>

                                        <div className="cancelacion-devolucion">

                                            <span>Devolución estimada</span>

                                            <strong>
                                                {moneda(devolucionEstimada)}
                                            </strong>

                                            <p>

                                                {devolucionEstimada > 0
                                                    ? "Corresponde al monto pagado neto."
                                                    : "No existen montos pagados pendientes de devolución."}

                                            </p>

                                        </div>

                                        <div className="cancelacion-advertencia">

                                            <i className="bi bi-exclamation-triangle"></i>

                                            <div>

                                                <strong>
                                                    Antes de continuar
                                                </strong>

                                                <p>

                                                    Esta operación cancelará
                                                    definitivamente la reserva.

                                                    Los pagos realizados serán
                                                    devueltos de forma simulada
                                                    cuando corresponda.

                                                </p>

                                            </div>

                                        </div>

                                        <div className="form-check mt-4 mb-4">

                                            <input
                                                id="confirmarCancelacion"
                                                type="checkbox"
                                                className="form-check-input"
                                                checked={confirmacion}
                                                onChange={e =>
                                                    setConfirmacion(
                                                        e.target.checked
                                                    )
                                                }
                                                disabled={cargando}
                                            />

                                            <label
                                                htmlFor="confirmarCancelacion"
                                                className="form-check-label"
                                            >

                                                Confirmo que deseo cancelar
                                                esta reserva.

                                            </label>

                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-danger w-100"
                                            onClick={cancelar}
                                            disabled={
                                                cargando ||
                                                !confirmacion
                                            }
                                        >

                                            <i className="bi bi-x-circle me-2"></i>

                                            {cargando
                                                ? "Procesando..."
                                                : "Confirmar cancelación"}

                                        </button>

                                        <a
                                            href={enlaceDetalle()}
                                            className="btn btn-outline-primary w-100 mt-3"
                                        >

                                            Conservar reserva

                                        </a>

                                        <p className="cancelacion-nota">

                                            Las devoluciones son académicas
                                            y no generan transferencias
                                            bancarias reales.

                                        </p>

                                    </>

                                ) : (

                                    <>

                                        <div className="alert alert-warning mt-4">

                                            No es posible cancelar
                                            una reserva en su estado actual.

                                        </div>

                                        <a
                                            href={enlaceDetalle()}
                                            className="btn btn-outline-primary w-100"
                                        >

                                            Ver detalle de reserva

                                        </a>

                                    </>

                                )}

                            </aside>

                        </div>

                    </div>

                )}

                <a
                    href={esCliente
                        ? "/mis-reservas"
                        : "/rf06-gestionar-reservas"}
                    className="btn btn-outline-primary mt-4"
                >

                    <i className="bi bi-arrow-left me-2"></i>

                    Volver a reservas

                </a>

            </div>

        </main>
    );
}