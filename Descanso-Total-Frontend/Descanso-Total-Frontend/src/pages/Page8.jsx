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
    Solicitada: "bg-warning text-dark",
    Confirmada: "bg-success",
    "Check-in": "bg-primary",
    "Check-out": "bg-secondary",
    Cancelada: "bg-danger"
};

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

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

        if (ocupado) {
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
            reserva.email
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

    return (

        <main className="container py-4">

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <h1>Gestión de reservas</h1>

                    <p className="text-muted mb-0">
                        Administra las reservas y solicitudes
                        de Hotel Descanso Total.
                    </p>

                </div>

                <a
                    href="/rf02-registrar-reserva"
                    className="btn btn-primary"
                >
                    <i className="bi bi-calendar-plus me-2"></i>
                    Nueva reserva
                </a>

            </div>

            <div className="row g-3 mb-4">

                {[
                    ["Total reservas", reservas.length],
                    [
                        "Solicitadas",
                        reservas.filter(r =>
                            r.estado === "Solicitada"
                        ).length
                    ],
                    [
                        "Confirmadas",
                        reservas.filter(r =>
                            r.estado === "Confirmada"
                        ).length
                    ],
                    [
                        "Huéspedes alojados (reservas)",
                        reservas.filter(r =>
                            r.estado === "Check-in"
                        ).length
                    ]
                ].map(([titulo, cantidad]) => (

                    <div
                        className="col-6 col-lg-3"
                        key={titulo}
                    >

                        <div className="card shadow-sm h-100">

                            <div className="card-body">

                                <p className="text-muted">
                                    {titulo}
                                </p>

                                <h3 className="mb-0">
                                    {cantidad}
                                </h3>

                            </div>

                        </div>

                    </div>

                ))}

            </div>

            <section className="card shadow-sm mb-4">

                <div className="card-body">

                    <h3>
                        <i className="bi bi-bell me-2"></i>
                        Alertas de recepción
                    </h3>

                    {errorAlertas ? (

                        <p className="text-danger">
                            {errorAlertas}
                        </p>

                    ) : alertas.length === 0 ? (

                        <p className="text-success mb-2">
                            {cargando
                                ? "Consultando alertas..."
                                : "No existen alertas pendientes."}
                        </p>

                    ) : (

                        alertas.map(alerta => (

                            <div
                                className="alert alert-warning"
                                key={alerta.codigo}
                            >

                                <strong>{alerta.codigo}</strong>

                                {" — "}{alerta.mensaje}

                            </div>

                        ))
                    )}

                    <small className="text-muted">
                        Actualización automática cada 15 segundos.
                    </small>

                </div>

            </section>

            {error && (

                <div className="alert alert-danger" role="alert">
                    {error}
                </div>
            )}

            {mensaje && (

                <div className="alert alert-success" role="status">
                    {mensaje}
                </div>
            )}

            <section className="card shadow-sm">

                <div className="card-body">

                    <h3>Reservas registradas</h3>

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <label
                                htmlFor="buscarReserva"
                                className="form-label"
                            >
                                Buscar reserva
                            </label>

                            <input
                                id="buscarReserva"
                                className="form-control"
                                placeholder="Código, huésped o correo"
                                value={busqueda}
                                onChange={e =>
                                    setBusqueda(e.target.value)
                                }
                            />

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

                        <table className="table table-striped align-middle">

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

                                        <td>{reserva.codigo}</td>

                                        <td>
                                            {reserva.nombre} {reserva.apellido}
                                        </td>

                                        <td>{reserva.habitacion}</td>

                                        <td>{reserva.entrada}</td>

                                        <td>{reserva.salida}</td>

                                        <td>{moneda(reserva.total)}</td>

                                        <td>

                                            <span className={
                                                "badge " +
                                                (colores[reserva.estado] ||
                                                    "bg-secondary")
                                            }>
                                                {reserva.estado}
                                            </span>

                                        </td>

                                        <td>

                                            <div className="d-flex flex-wrap gap-2">

                                                <a
                                                    className="btn btn-sm btn-outline-primary"
                                                    href={enlace(
                                                        "/rf03-estado-de-reserva",
                                                        reserva.codigo
                                                    )}
                                                >
                                                    Ver detalle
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
                                                        Confirmar
                                                    </button>

                                                )}

                                                {reserva.estado === "Confirmada" && (

                                                    <a
                                                        className="btn btn-sm btn-success"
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
                                                        className="btn btn-sm btn-success"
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
                                            className="text-center text-muted py-4"
                                        >
                                            {cargando
                                                ? "Cargando reservas..."
                                                : "No existen reservas para mostrar."}
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">

                        <p className="text-muted mb-0">
                            {filtradas.length} reservas encontradas.
                        </p>

                        <div className="d-flex align-items-center gap-3">

                            <button
                                className="btn btn-outline-primary"
                                disabled={paginaActual === 1}
                                onClick={() =>
                                    setPagina(paginaActual - 1)
                                }
                            >
                                Anterior
                            </button>

                            <span>
                                {paginaActual} / {totalPaginas}
                            </span>

                            <button
                                className="btn btn-outline-primary"
                                disabled={paginaActual === totalPaginas}
                                onClick={() =>
                                    setPagina(paginaActual + 1)
                                }
                            >
                                Siguiente
                            </button>

                        </div>

                    </div>

                </div>

            </section>

        </main>
    );
}