import React, { useEffect, useState } from "react";
import { api } from "../services/api";

const estados = [
    "Solicitada",
    "Confirmada",
    "Check-in",
    "Check-out",
    "Cancelada"
];

const colores = {
    Solicitada: "gestion-solicitada",
    Confirmada: "gestion-confirmada",
    "Check-in": "gestion-checkin",
    "Check-out": "gestion-checkout",
    Cancelada: "gestion-cancelada"
};

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const fecha = valor =>
    valor
        ? valor.substring(0, 10).split("-").reverse().join("-")
        : "-";

export default function Page8() {

    const [reservas, setReservas] = useState([]);
    const [alertas, setAlertas] = useState([]);

    const [busqueda, setBusqueda] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("Todos");

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [errorAlertas, setErrorAlertas] = useState("");

    const [ocupado, setOcupado] = useState(false);
    const [cargando, setCargando] = useState(true);

    const [pagina, setPagina] = useState(1);

    const porPagina = 10;

    useEffect(() => {

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = "/styles/RF06-Gestionar reservas-estilos.css";

        document.head.appendChild(link);

        return () => link.remove();

    }, []);

    useEffect(() => {

        let activo = true;
        let consultando = false;

        async function cargar() {

            if (consultando || ocupado) {
                return;
            }

            consultando = true;

            try {

                const resultados = await Promise.allSettled([
                    api("/reservas"),
                    api("/alertas")
                ]);

                if (!activo) {
                    return;
                }

                if (resultados[0].status === "fulfilled") {

                    setReservas(resultados[0].value);
                    setError("");

                } else {

                    setError(resultados[0].reason.message);
                }

                if (resultados[1].status === "fulfilled") {

                    setAlertas(resultados[1].value);
                    setErrorAlertas("");

                } else {

                    setErrorAlertas(
                        "No se pudieron actualizar las alertas."
                    );
                }

            } finally {

                consultando = false;

                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargar();

        const timer = setInterval(cargar, 15000);

        return () => {

            activo = false;
            clearInterval(timer);
        };

    }, [ocupado]);

    useEffect(() => {

        setPagina(1);

    }, [busqueda, filtroEstado]);

    async function confirmarReserva(reserva) {

        if (ocupado || reserva.estado !== "Solicitada") {
            return;
        }

        if (!window.confirm(
            "¿Deseas confirmar la reserva " +
            reserva.codigo + "?"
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
                "/estado/confirmar",
                "PUT"
            );

            setReservas(anterior =>
                anterior.map(r =>
                    r.codigo === actualizada.codigo
                        ? actualizada
                        : r
                )
            );

            setMensaje(
                "Reserva confirmada. El huésped ya puede realizar el pago."
            );

        } catch (e) {

            setError(e.message);

        } finally {

            setOcupado(false);
        }
    }

    const filtradas = reservas.filter(reserva => {

        const texto = busqueda.trim().toLowerCase();

        const coincideTexto = [
            reserva.codigo,
            reserva.nombre,
            reserva.apellido,
            reserva.email,
            reserva.habitacion
        ].join(" ").toLowerCase().includes(texto);

        const coincideEstado =
            filtroEstado === "Todos" ||
            reserva.estado === filtroEstado;

        return coincideTexto && coincideEstado;
    });

    const totalPaginas = Math.max(
        1,
        Math.ceil(filtradas.length / porPagina)
    );

    const paginaActual = Math.min(
        pagina,
        totalPaginas
    );

    const visibles = filtradas.slice(
        (paginaActual - 1) * porPagina,
        paginaActual * porPagina
    );

    function enlace(ruta, codigo) {

        return ruta + "?codigo=" +
            encodeURIComponent(codigo);
    }

    const indicadores = [
        [
            "bi-calendar3",
            "Total reservas",
            reservas.length,
            "gestion-icono-total"
        ],
        [
            "bi-clock",
            "Solicitadas",
            reservas.filter(r =>
                r.estado === "Solicitada"
            ).length,
            "gestion-icono-pendiente"
        ],
        [
            "bi-calendar-check",
            "Confirmadas",
            reservas.filter(r =>
                r.estado === "Confirmada"
            ).length,
            "gestion-icono-confirmada"
        ],
        [
            "bi-door-open",
            "Reservas alojadas",
            reservas.filter(r =>
                r.estado === "Check-in"
            ).length,
            "gestion-icono-alojada"
        ]
    ];

    return (
        <main className="hotel-gestion">

            <section className="gestion-banner">

                <div className="container-fluid px-lg-5">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">

                        <div>

                            <span>
                                PORTAL DEL PERSONAL
                            </span>

                            <h1>Gestión de reservas</h1>

                            <p>
                                Administración y seguimiento
                                de reservas del hotel.
                            </p>

                        </div>

                        <a
                            href="/rf02-registrar-reserva"
                            className="btn btn-dorado"
                        >

                            <i className="bi bi-calendar-plus me-2"></i>

                            Nueva reserva

                        </a>

                    </div>

                </div>

            </section>

            <div className="container-fluid px-lg-5 gestion-contenido">

                <div className="row g-3 mb-4">

                    {indicadores.map(
                        ([icono, titulo, cantidad, clase]) => (

                            <div
                                className="col-sm-6 col-xl-3"
                                key={titulo}
                            >

                                <div className="gestion-indicador">

                                    <div className={
                                        "gestion-indicador-icono " +
                                        clase
                                    }>

                                        <i className={"bi " + icono}></i>

                                    </div>

                                    <div>

                                        <strong>
                                            {cargando || error
                                                ? "—"
                                                : cantidad}
                                        </strong>

                                        <span>{titulo}</span>

                                    </div>

                                </div>

                            </div>

                        )
                    )}

                </div>

                <section className="gestion-panel mb-4">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">

                        <h2 className="mb-0">

                            <i className="bi bi-bell me-2"></i>

                            Alertas de recepción

                        </h2>

                        {!errorAlertas && !cargando && (

                            <span className="gestion-alertas-contador">

                                {alertas.length}

                                {" "}

                                {alertas.length === 1
                                    ? "alerta pendiente"
                                    : "alertas pendientes"}

                            </span>

                        )}

                    </div>

                    {errorAlertas ? (

                        <div className="alert alert-danger mb-3">

                            {errorAlertas}

                        </div>

                    ) : cargando ? (

                        <p className="text-muted">

                            Consultando alertas...

                        </p>

                    ) : alertas.length === 0 ? (

                        <div className="gestion-sin-alertas">

                            <i className="bi bi-check-circle me-2"></i>

                            No existen alertas pendientes.

                        </div>

                    ) : (

                        alertas.map(alerta => (

                            <div
                                className="alert alert-warning"
                                key={alerta.codigo}
                            >

                                <i className="bi bi-exclamation-triangle me-2"></i>

                                <strong>{alerta.codigo}</strong>

                                {" — "}

                                {alerta.mensaje}

                            </div>

                        ))
                    )}

                    <small className="text-muted d-block mt-3">

                        <i className="bi bi-arrow-repeat me-1"></i>

                        Actualización automática cada 15 segundos.

                    </small>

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

                <section className="gestion-panel">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">

                        <h2 className="mb-0">

                            <i className="bi bi-journal-text me-2"></i>

                            Reservas registradas

                        </h2>

                        <span className="text-muted">

                            {filtradas.length} registros

                        </span>

                    </div>

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <label
                                htmlFor="buscarReserva"
                                className="form-label"
                            >

                                Buscar reserva

                            </label>

                            <div className="input-group">

                                <span className="input-group-text">

                                    <i className="bi bi-search"></i>

                                </span>

                                <input
                                    id="buscarReserva"
                                    className="form-control"
                                    placeholder="Código, huésped, correo o habitación"
                                    value={busqueda}
                                    onChange={e =>
                                        setBusqueda(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                        <div className="col-md-4">

                            <label
                                htmlFor="filtroEstado"
                                className="form-label"
                            >

                                Estado

                            </label>

                            <select
                                id="filtroEstado"
                                className="form-select"
                                value={filtroEstado}
                                onChange={e =>
                                    setFiltroEstado(e.target.value)
                                }
                            >

                                <option value="Todos">

                                    Todos los estados

                                </option>

                                {estados.map(estado => (

                                    <option
                                        key={estado}
                                        value={estado}
                                    >

                                        {estado}

                                    </option>

                                ))}

                            </select>

                        </div>

                    </div>

                    <div className="table-responsive">

                        <table className="table gestion-tabla align-middle">

                            <thead>

                                <tr>

                                    <th>Código</th>
                                    <th>Huésped</th>
                                    <th>Habitación</th>
                                    <th>Entrada</th>
                                    <th>Salida</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>

                                </tr>

                            </thead>

                            <tbody>

                                {visibles.map(reserva => (

                                    <tr key={reserva.codigo}>

                                        <td>

                                            <span className="gestion-codigo">

                                                {reserva.codigo}

                                            </span>

                                        </td>

                                        <td>

                                            <strong className="gestion-huesped">

                                                {reserva.nombre} {reserva.apellido}

                                            </strong>

                                            <small className="d-block text-muted">

                                                {reserva.email}

                                            </small>

                                        </td>

                                        <td>

                                            {reserva.habitacion}

                                        </td>

                                        <td className="text-nowrap">

                                            {fecha(reserva.entrada)}

                                        </td>

                                        <td className="text-nowrap">

                                            {fecha(reserva.salida)}

                                        </td>

                                        <td className="gestion-precio">

                                            {moneda(reserva.total)}

                                        </td>

                                        <td>

                                            <span className={
                                                "gestion-estado " +
                                                (colores[reserva.estado] || "")
                                            }>

                                                {reserva.estado}

                                            </span>

                                        </td>

                                        <td>

                                            <div className="gestion-acciones">

                                                <a
                                                    className="btn btn-sm btn-outline-primary"
                                                    href={enlace(
                                                        "/rf03-estado-de-reserva",
                                                        reserva.codigo
                                                    )}
                                                >

                                                    <i className="bi bi-eye me-1"></i>

                                                    Detalle

                                                </a>

                                                {reserva.estado === "Solicitada" && (

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-success"
                                                        disabled={ocupado}
                                                        onClick={() =>
                                                            confirmarReserva(reserva)
                                                        }
                                                    >

                                                        <i className="bi bi-check-lg me-1"></i>

                                                        Confirmar

                                                    </button>

                                                )}

                                                {reserva.estado === "Confirmada" && (

                                                    <a
                                                        className="btn btn-sm btn-dorado"
                                                        href={enlace(
                                                            "/rf07-check-in",
                                                            reserva.codigo
                                                        )}
                                                    >

                                                        Check-in

                                                    </a>

                                                )}

                                                {reserva.estado === "Check-in" && (

                                                    <a
                                                        className="btn btn-sm btn-dorado"
                                                        href={enlace(
                                                            "/rf09-check-out-y-cobro",
                                                            reserva.codigo
                                                        )}
                                                    >

                                                        Check-out

                                                    </a>

                                                )}

                                                {["Solicitada", "Confirmada"].includes(
                                                    reserva.estado
                                                ) && (

                                                    <a
                                                        className="btn btn-sm btn-outline-danger"
                                                        href={enlace(
                                                            "/rf05-cancelar-reserva",
                                                            reserva.codigo
                                                        )}
                                                    >

                                                        Cancelar

                                                    </a>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                {visibles.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan="8"
                                            className="text-center text-muted py-5"
                                        >

                                            {cargando
                                                ? "Cargando reservas..."
                                                : error
                                                    ? "No fue posible consultar las reservas."
                                                    : "No existen reservas para mostrar."}

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                    <div className="gestion-paginacion">

                        <p className="text-muted mb-0">

                            {filtradas.length === 0
                                ? "0 registros"
                                : `Mostrando ${(paginaActual - 1) * porPagina + 1}–${Math.min(paginaActual * porPagina, filtradas.length)} de ${filtradas.length} reservas`}

                        </p>

                        <div className="d-flex align-items-center gap-3">

                            <button
                                type="button"
                                className="btn btn-outline-primary"
                                disabled={paginaActual === 1}
                                onClick={() =>
                                    setPagina(paginaActual - 1)
                                }
                            >

                                <i className="bi bi-chevron-left me-1"></i>

                                Anterior

                            </button>

                            <span className="text-nowrap">

                                {paginaActual} / {totalPaginas}

                            </span>

                            <button
                                type="button"
                                className="btn btn-outline-primary"
                                disabled={paginaActual === totalPaginas}
                                onClick={() =>
                                    setPagina(paginaActual + 1)
                                }
                            >

                                Siguiente

                                <i className="bi bi-chevron-right ms-1"></i>

                            </button>

                        </div>

                    </div>

                </section>

            </div>

        </main>
    );
}