import React, { useEffect, useState } from "react";
import { api } from "../services/api";

export default function Page15() {

    const [reservas, setReservas] = useState([]);
    const [filtro, setFiltro] = useState("Todas");
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    async function cargarReservas() {

        setCargando(true);
        setError("");

        try {

            const datos = await api("/reservas");

            setReservas(datos);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        cargarReservas();

    }, []);

    function formatoPrecio(valor) {

        return new Intl.NumberFormat("es-CL", {
            style: "currency",
            currency: "CLP"
        }).format(valor ?? 0);
    }

    function formatoFecha(fecha) {

        if (!fecha) {
            return "-";
        }

        return fecha.split("-").reverse().join("/");
    }

    function claseEstado(estado) {

        const clases = {
            Solicitada: "bg-warning text-dark",
            Confirmada: "bg-success",
            Cancelada: "bg-danger",
            "Check-in": "bg-primary",
            "Check-out": "bg-secondary"
        };

        return clases[estado] || "bg-secondary";
    }

    const reservasFiltradas = reservas.filter(reserva =>

        filtro === "Todas" ||
        reserva.estado === filtro

    );

    return (
        <main className="container py-5">

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <h1 style={{ color: "#0b2d48" }}>
                        Mis reservas
                    </h1>

                    <p className="text-muted mb-0">
                        Consulta y administra tus reservas.
                    </p>

                </div>

                <a
                    href="/rf01-disponibilidad"
                    className="btn btn-primary"
                >
                    <i className="bi bi-calendar-plus me-2"></i>
                    Nueva reserva
                </a>

            </div>

            <div className="card shadow-sm mb-4">

                <div className="card-body">

                    <div className="row align-items-end g-3">

                        <div className="col-md-4">

                            <label
                                htmlFor="filtroEstado"
                                className="form-label"
                            >
                                Estado de la reserva
                            </label>

                            <select
                                id="filtroEstado"
                                className="form-select"
                                value={filtro}
                                onChange={e =>
                                    setFiltro(e.target.value)
                                }
                            >
                                <option>Todas</option>
                                <option>Solicitada</option>
                                <option>Confirmada</option>
                                <option>Check-in</option>
                                <option>Check-out</option>
                                <option>Cancelada</option>
                            </select>

                        </div>

                        <div className="col-md-auto">

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={cargarReservas}
                                disabled={cargando}
                            >
                                <i className="bi bi-arrow-clockwise me-2"></i>
                                Actualizar
                            </button>

                        </div>

                    </div>

                </div>

            </div>

            {error && (

                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {cargando ? (

                <div className="text-center py-5">

                    <div
                        className="spinner-border text-primary"
                        role="status"
                    >
                        <span className="visually-hidden">
                            Cargando...
                        </span>
                    </div>

                    <p className="mt-3">
                        Cargando reservas...
                    </p>

                </div>

            ) : !error && reservasFiltradas.length === 0 ? (

                <div className="card shadow-sm text-center p-5">

                    <i
                        className="bi bi-calendar-x text-muted"
                        style={{ fontSize: "50px" }}
                    ></i>

                    <h4 className="mt-3">
                        No tienes reservas para mostrar
                    </h4>

                    <p className="text-muted">
                        Consulta nuestras habitaciones y realiza una reserva.
                    </p>

                    <div>

                        <a
                            href="/rf01-disponibilidad"
                            className="btn btn-primary"
                        >
                            Ver habitaciones
                        </a>

                    </div>

                </div>

            ) : (

                <div className="row g-4">

                    {reservasFiltradas.map(reserva => (

                        <div
                            className="col-md-6 col-xl-4"
                            key={reserva.codigo}
                        >

                            <div className="card shadow-sm h-100">

                                <div className="card-header bg-white d-flex justify-content-between align-items-center gap-2 flex-wrap">

                                    <small className="text-muted text-break">
                                        {reserva.codigo}
                                    </small>

                                    <span className={
                                        "badge " +
                                        claseEstado(reserva.estado)
                                    }>
                                        {reserva.estado}
                                    </span>

                                </div>

                                <div className="card-body">

                                    <h5 className="card-title mb-3">
                                        {reserva.habitacion}
                                    </h5>

                                    <p>
                                        <i className="bi bi-calendar-event me-2"></i>
                                        Entrada: {formatoFecha(reserva.entrada)}
                                    </p>

                                    <p>
                                        <i className="bi bi-calendar-check me-2"></i>
                                        Salida: {formatoFecha(reserva.salida)}
                                    </p>

                                    <p>
                                        <i className="bi bi-people me-2"></i>
                                        Huéspedes: {reserva.huespedes}
                                    </p>

                                    <p>
                                        <i className="bi bi-moon me-2"></i>
                                        Noches: {reserva.noches}
                                    </p>

                                    <hr />

                                    <div className="d-flex justify-content-between">

                                        <strong>Total</strong>

                                        <strong>
                                            {formatoPrecio(reserva.total)}
                                        </strong>

                                    </div>

                                </div>

                                <div className="card-footer bg-white d-grid gap-2">

                                    <a
                                        href={
                                            "/rf03-estado-de-reserva?codigo=" +
                                            encodeURIComponent(reserva.codigo)
                                        }
                                        className="btn btn-outline-primary"
                                    >
                                        Ver detalle
                                    </a>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>
            )}

        </main>
    );
}