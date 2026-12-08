import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import {
    categoriaHabitacion,
    imagenHabitacion
} from "../utils/habitaciones";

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

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = "/styles/MisReservas-estilos.css";

        document.head.appendChild(link);

        cargarReservas();

        return () => link.remove();

    }, []);

    function formatoPrecio(valor) {

        return "$" +
            Number(valor ?? 0).toLocaleString("es-CL");
    }

    function formatoFecha(fecha) {

        return fecha
            ? fecha.substring(0, 10).split("-").reverse().join("-")
            : "-";
    }

    function claseEstado(estado) {

        const clases = {
            Solicitada: "mis-solicitada",
            Confirmada: "mis-confirmada",
            Cancelada: "mis-cancelada",
            "Check-in": "mis-checkin",
            "Check-out": "mis-checkout"
        };

        return clases[estado] || "";
    }

    const reservasFiltradas = reservas.filter(reserva =>

        filtro === "Todas" ||
        reserva.estado === filtro

    );

    const activas = reservas.filter(reserva =>

        ["Solicitada", "Confirmada", "Check-in"].includes(
            reserva.estado
        )

    ).length;

    const finalizadas = reservas.filter(reserva =>

        reserva.estado === "Check-out"

    ).length;

    return (
        <main className="hotel-mis-reservas">

            <section className="mis-reservas-banner">

                <span>TU ESPACIO PERSONAL</span>

                <h1>Mis reservas</h1>

                <p>
                    Consulta y administra tus estadías
                    en Descanso Total.
                </p>

            </section>

            <div className="container mis-reservas-contenido">

                {!cargando && !error && (

                    <div className="row g-3 mb-4">

                        {[
                            ["bi-calendar3", "Total reservas", reservas.length],
                            ["bi-calendar-check", "Reservas activas", activas],
                            ["bi-check-circle", "Estadías finalizadas", finalizadas]
                        ].map(([icono, titulo, cantidad]) => (

                            <div className="col-md-4" key={titulo}>

                                <div className="mis-indicador">

                                    <div className="mis-indicador-icono">

                                        <i className={"bi " + icono}></i>

                                    </div>

                                    <div>

                                        <strong>{cantidad}</strong>

                                        <span>{titulo}</span>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

                <section className="mis-reservas-filtros">

                    <div className="row g-3 align-items-end">

                        <div className="col-md-5">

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
                                className="btn btn-outline-primary w-100"
                                onClick={cargarReservas}
                                disabled={cargando}
                            >

                                <i className="bi bi-arrow-clockwise me-2"></i>

                                Actualizar

                            </button>

                        </div>

                        <div className="col-md ms-md-auto text-md-end">

                            <a
                                href="/rf01-disponibilidad"
                                className="btn btn-dorado"
                            >

                                <i className="bi bi-calendar-plus me-2"></i>

                                Nueva reserva

                            </a>

                        </div>

                    </div>

                </section>

                {error && (

                    <div className="alert alert-danger" role="alert">

                        {error}

                    </div>

                )}

                {cargando ? (

                    <div className="mis-reservas-vacio">

                        <div
                            className="spinner-border text-primary"
                            role="status"
                        >

                            <span className="visually-hidden">
                                Cargando...
                            </span>

                        </div>

                        <p className="mt-3 mb-0">

                            Cargando tus reservas...

                        </p>

                    </div>

                ) : !error && (

                    <>

                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">

                            <h2 className="mis-reservas-titulo">

                                {filtro === "Todas"
                                    ? "Tus reservas"
                                    : "Reservas: " + filtro}

                            </h2>

                            <span className="text-muted">

                                {reservasFiltradas.length}

                                {" "}

                                {reservasFiltradas.length === 1
                                    ? "reserva encontrada"
                                    : "reservas encontradas"}

                            </span>

                        </div>

                        {reservasFiltradas.length === 0 ? (

                            <section className="mis-reservas-vacio">

                                <i className="bi bi-calendar-x"></i>

                                <h2>

                                    {reservas.length === 0
                                        ? "Aún no tienes reservas"
                                        : "No hay reservas con este estado"}

                                </h2>

                                <p>

                                    {reservas.length === 0
                                        ? "Descubre nuestras habitaciones y planifica tu próxima estadía."
                                        : "Selecciona otro estado para consultar tus reservas."}

                                </p>

                                {reservas.length === 0 ? (

                                    <a
                                        href="/rf01-disponibilidad"
                                        className="btn btn-dorado"
                                    >

                                        Ver habitaciones

                                    </a>

                                ) : (

                                    <button
                                        type="button"
                                        className="btn btn-outline-primary"
                                        onClick={() => setFiltro("Todas")}
                                    >

                                        Ver todas las reservas

                                    </button>

                                )}

                            </section>

                        ) : (

                            <div className="row g-4">

                                {reservasFiltradas.map(reserva => {

                                    const categoria =
                                        categoriaHabitacion(
                                            reserva.habitacion
                                        );

                                    return (

                                        <div
                                            className="col-md-6 col-xl-4"
                                            key={reserva.codigo}
                                        >

                                            <article className="mis-reserva-tarjeta">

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

                                                <div className="mis-reserva-body">

                                                    <div className="mis-reserva-encabezado">

                                                        <small>

                                                            {reserva.codigo}

                                                        </small>

                                                        <span className={
                                                            "mis-reserva-estado " +
                                                            claseEstado(reserva.estado)
                                                        }>

                                                            {reserva.estado}

                                                        </span>

                                                    </div>

                                                    <h3>{categoria}</h3>

                                                    <div className="mis-reserva-dato">

                                                        <span>

                                                            <i className="bi bi-calendar-event me-2"></i>

                                                            Entrada

                                                        </span>

                                                        <strong>

                                                            {formatoFecha(reserva.entrada)}

                                                        </strong>

                                                    </div>

                                                    <div className="mis-reserva-dato">

                                                        <span>

                                                            <i className="bi bi-calendar-check me-2"></i>

                                                            Salida

                                                        </span>

                                                        <strong>

                                                            {formatoFecha(reserva.salida)}

                                                        </strong>

                                                    </div>

                                                    <div className="mis-reserva-dato">

                                                        <span>

                                                            <i className="bi bi-people me-2"></i>

                                                            Huéspedes

                                                        </span>

                                                        <strong>

                                                            {reserva.huespedes}

                                                        </strong>

                                                    </div>

                                                    <div className="mis-reserva-dato">

                                                        <span>

                                                            <i className="bi bi-moon me-2"></i>

                                                            Noches

                                                        </span>

                                                        <strong>

                                                            {reserva.noches}

                                                        </strong>

                                                    </div>

                                                    <div className="mis-reserva-total">

                                                        <span>

                                                            Total reserva

                                                        </span>

                                                        <strong>

                                                            {formatoPrecio(reserva.total)}

                                                        </strong>

                                                    </div>

                                                    <a
                                                        href={
                                                            "/rf03-estado-de-reserva?codigo=" +
                                                            encodeURIComponent(
                                                                reserva.codigo
                                                            )
                                                        }
                                                        className="btn btn-outline-primary w-100 mt-4"
                                                    >

                                                        Ver detalle

                                                        <i className="bi bi-arrow-right ms-2"></i>

                                                    </a>

                                                </div>

                                            </article>

                                        </div>

                                    );
                                })}

                            </div>

                        )}

                    </>

                )}

            </div>

        </main>
    );
}