import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import Page19 from "./Page19";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const fechaVisible = valor =>
    valor ? valor.substring(0, 10).split("-").reverse().join("-") : "-";

const porcentaje = (cantidad, total) =>
    total > 0
        ? Math.round(cantidad * 1000 / total) / 10
        : 0;

function Indicador({ titulo, valor, icono, color }) {

    return (

        <div className="col-6 col-lg-3">

            <div className="card reporte-indicador h-100">

                <div className="card-body">

                    <div className="d-flex align-items-center justify-content-between gap-2">

                        <div>

                            <p className="text-muted mb-2">
                                {titulo}
                            </p>

                            <h3 className={"mb-0 " + color}>
                                {valor}
                            </h3>

                        </div>

                        <i className={
                            "bi " +
                            icono +
                            " fs-2 " +
                            color
                        }></i>

                    </div>

                </div>

            </div>

        </div>
    );
}

function Grafico({ titulo, datos, total, formato }) {

    return (

        <section className="card reporte-grafico h-100">

            <div className="card-body">

                <h3 className="h5 mb-4">
                    {titulo}
                </h3>

                {datos.map(dato => {

                    const avance = porcentaje(
                        dato.valor,
                        total
                    );

                    return (

                        <div className="mb-3" key={dato.nombre}>

                            <div className="d-flex justify-content-between gap-2 mb-2">

                                <span>{dato.nombre}</span>

                                <strong>
                                    {formato
                                        ? formato(dato.valor)
                                        : dato.valor}
                                </strong>

                            </div>

                            <div
                                className="progress"
                                style={{ height: "14px" }}
                                role="progressbar"
                                aria-label={dato.nombre}
                                aria-valuenow={
                                    Math.min(100, Math.max(0, avance))
                                }
                                aria-valuemin={0}
                                aria-valuemax={100}
                            >

                                <div
                                    className={
                                        "progress-bar " +
                                        dato.color
                                    }
                                    style={{
                                        width: Math.min(
                                            100,
                                            Math.max(0, avance)
                                        ) + "%"
                                    }}
                                ></div>

                            </div>

                        </div>
                    );
                })}

            </div>

        </section>
    );
}

function exportarCSV(nombre, filas) {

    function escapar(valor) {

        let texto = String(valor ?? "");

        if (/^\s*[=+\-@\t\r]/.test(texto)) {

            texto = "'" + texto;
        }

        return '"' + texto.replace(/"/g, '""') + '"';
    }

    const contenido = "\uFEFF" + filas
        .map(fila => fila.map(escapar).join(";"))
        .join("\r\n");

    const archivo = new Blob(
        [contenido],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = nombre + ".csv";

    document.body.appendChild(enlace);

    enlace.click();
    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function Page12() {

    const [pestana, setPestana] = useState("general");

    const [resumen, setResumen] = useState(null);
    const [reservas, setReservas] = useState([]);

    const [desde, setDesde] = useState("");
    const [hasta, setHasta] = useState("");

    const [periodo, setPeriodo] = useState(null);

    const [cargando, setCargando] = useState(true);
    const [consultando, setConsultando] = useState(false);

    const [error, setError] = useState("");
    const [errorPeriodo, setErrorPeriodo] = useState("");

    const [actualizacion, setActualizacion] = useState("");

    async function cargarResumen() {

        setCargando(true);
        setError("");

        try {

            const datos = await api("/reportes/resumen");

            setResumen(datos);

            setActualizacion(
                new Date().toLocaleString("es-CL", { timeZone: "America/Santiago", hour12: false })
            );

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/styles/RF10-Reportes-estilos.css";
        document.head.appendChild(link);
        cargarResumen();
        return () => link.remove();

    }, []);

    async function generarReporte(e) {

        e.preventDefault();

        setErrorPeriodo("");

        if (!desde || !hasta) {

            setErrorPeriodo(
                "Debes seleccionar ambas fechas."
            );

            return;
        }

        if (hasta < desde) {

            setErrorPeriodo(
                "La fecha final no puede ser anterior a la inicial."
            );

            return;
        }

        setConsultando(true);
        setPeriodo(null);
        setReservas([]);

        try {

            const todas = await api("/reportes");

            const filtradas = todas.filter(reserva =>
                reserva.entrada >= desde &&
                reserva.entrada <= hasta
            );

            setReservas(filtradas);

            setPeriodo({ desde, hasta });

        } catch (e) {

            setErrorPeriodo(e.message);

        } finally {

            setConsultando(false);
        }
    }

    function cambiarFecha(campo, valor) {

        if (campo === "desde") {

            setDesde(valor);

        } else {

            setHasta(valor);
        }

        setPeriodo(null);
        setReservas([]);
        setErrorPeriodo("");
    }

    const habitaciones = resumen?.habitaciones;
    const estados = resumen?.reservas;
    const finanzas = resumen?.finanzas;
    const limpieza = resumen?.limpieza;
    const novedades = resumen?.novedades;

    const reservasNoCanceladas = reservas.filter(
        r => r.estado !== "Cancelada"
    );

    const valorReservado = reservasNoCanceladas.reduce(
        (total, r) => total + Number(r.total || 0),
        0
    );

    const porcentajeLimpieza = limpieza
        ? porcentaje(
            limpieza.completadas,
            limpieza.completadas +
            limpieza.pendientes +
            limpieza.enProceso
        )
        : 0;

    const porcentajeResolucion = novedades
        ? porcentaje(
            novedades.resueltas,
            novedades.total
        )
        : 0;

    const datosHabitaciones = habitaciones ? [

        {
            nombre: "Disponibles",
            valor: habitaciones.disponibles,
            color: "bg-success"
        },
        {
            nombre: "Ocupadas",
            valor: habitaciones.ocupadas,
            color: "bg-primary"
        },
        {
            nombre: "En limpieza",
            valor: habitaciones.enLimpieza,
            color: "bg-warning"
        }

    ] : [];

    const datosReservas = estados ? [

        {
            nombre: "Solicitadas",
            valor: estados.solicitadas,
            color: "bg-warning"
        },
        {
            nombre: "Confirmadas",
            valor: estados.confirmadas,
            color: "bg-success"
        },
        {
            nombre: "Check-in",
            valor: estados.checkIn,
            color: "bg-primary"
        },
        {
            nombre: "Check-out",
            valor: estados.checkOut,
            color: "bg-secondary"
        },
        {
            nombre: "Canceladas",
            valor: estados.canceladas,
            color: "bg-danger"
        }

    ] : [];

    const datosLimpieza = limpieza ? [

        {
            nombre: "Pendientes",
            valor: limpieza.pendientes,
            color: "bg-warning"
        },
        {
            nombre: "En proceso",
            valor: limpieza.enProceso,
            color: "bg-primary"
        },
        {
            nombre: "Completadas",
            valor: limpieza.completadas,
            color: "bg-success"
        }

    ] : [];

    const datosNovedades = novedades ? [

        {
            nombre: "Pendientes",
            valor: novedades.pendientes,
            color: "bg-warning"
        },
        {
            nombre: "Resueltas",
            valor: novedades.resueltas,
            color: "bg-success"
        }

    ] : [];

    const datosPeriodo = [
        ["Solicitada", "bg-warning"],
        ["Confirmada", "bg-success"],
        ["Check-in", "bg-primary"],
        ["Check-out", "bg-secondary"],
        ["Cancelada", "bg-danger"]
    ].map(([estado, color]) => ({

        nombre: estado,

        valor: reservas.filter(
            r => r.estado === estado
        ).length,

        color
    }));

    function descargarResumen() {

        if (!resumen) {

            return;
        }

        const filas = [

            ["Categoría", "Indicador", "Valor"],

            ["General", "Fecha de actualización", actualizacion],

            ["Habitaciones", "Total", habitaciones.total],
            ["Habitaciones", "Disponibles", habitaciones.disponibles],
            ["Habitaciones", "Ocupadas", habitaciones.ocupadas],
            ["Habitaciones", "En limpieza", habitaciones.enLimpieza],
            ["Habitaciones", "Ocupación (%)", habitaciones.porcentajeOcupacion],

            ["Reservas", "Total", estados.total],
            ["Reservas", "Solicitadas", estados.solicitadas],
            ["Reservas", "Confirmadas", estados.confirmadas],
            ["Reservas", "Check-in", estados.checkIn],
            ["Reservas", "Check-out", estados.checkOut],
            ["Reservas", "Canceladas", estados.canceladas],

            ["Finanzas", "Ingresos registrados", finanzas.ingresos],
            ["Finanzas", "Devoluciones", finanzas.devoluciones],
            ["Finanzas", "Ingresos netos", finanzas.ingresosNetos],
            ["Finanzas", "Cantidad de pagos", finanzas.cantidadPagos],
            ["Finanzas", "Cantidad de devoluciones", finanzas.cantidadDevoluciones],

            ["Limpieza", "Pendientes", limpieza.pendientes],
            ["Limpieza", "En proceso", limpieza.enProceso],
            ["Limpieza", "Completadas", limpieza.completadas],
            ["Limpieza", "Habitaciones con limpieza completada (%)", porcentajeLimpieza],

            ["Novedades", "Total", novedades.total],
            ["Novedades", "Pendientes", novedades.pendientes],
            ["Novedades", "Resueltas", novedades.resueltas],
            ["Novedades", "Resolución (%)", porcentajeResolucion]
        ];

        exportarCSV(
            "Descanso-Total-Reporte-General",
            filas
        );
    }

    function descargarReservas() {

        if (!periodo) {

            return;
        }

        const filas = [

            [
                "Código",
                "Huésped",
                "Habitación",
                "Entrada",
                "Salida",
                "Huéspedes",
                "Estado",
                "Total CLP"
            ],

            ...reservas.map(r => [

                r.codigo,
                r.nombre + " " + r.apellido,
                r.habitacion,
                r.entrada,
                r.salida,
                r.huespedes,
                r.estado,
                r.total
            ])
        ];

        exportarCSV(
            "Reservas-" +
            periodo.desde +
            "-al-" +
            periodo.hasta,
            filas
        );
    }

        const pestanas = [

            ["general", "Resumen general", "bi-speedometer2"],
            ["reservas", "Reservas", "bi-calendar-check"],
            ["finanzas", "Finanzas", "bi-wallet2"],
            ["operaciones", "Operaciones", "bi-clipboard-data"],
            ["costos", "Costos", "bi-cash-stack"]
        ];

    return (

        <main className="hotel-reportes">

            <section className="reportes-banner">
                <div className="container-fluid px-lg-5">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div>
                            <span className="reportes-etiqueta">PORTAL DEL PERSONAL · ADMINISTRACIÓN</span>
                            <h1>Panel de reportes</h1>
                            <p>Gestión operacional y financiera de Hotel Descanso Total.</p>
                            {actualizacion && (
                                <small>Última actualización: {actualizacion}</small>
                            )}
                        </div>
                        <div className="d-flex flex-wrap gap-2 d-print-none">
                            <button type="button" className="btn btn-outline-light" onClick={cargarResumen} disabled={cargando}>
                                <i className="bi bi-arrow-clockwise me-2"></i>Actualizar
                            </button>
                            <button type="button" className="btn btn-outline-light" onClick={() => window.print()} disabled={!resumen || cargando || !!error}>
                                <i className="bi bi-printer me-2"></i>Imprimir
                            </button>
                            <button type="button" className="btn btn-dorado" onClick={descargarResumen} disabled={!resumen || cargando || !!error}>
                                <i className="bi bi-download me-2"></i>Exportar resumen
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            <div className="container-fluid px-lg-5 reportes-contenido">

            {error && (

                <div
                    className="alert alert-danger"
                    role="alert"
                >
                    {error}
                </div>

            )}

            {cargando && (

                <div className="text-center py-4">

                    <div
                        className="spinner-border text-primary"
                        role="status"
                    >

                        <span className="visually-hidden">
                            Cargando...
                        </span>

                    </div>

                    <p className="text-muted mt-2">
                        Consultando reportes...
                    </p>

                </div>

            )}

            {resumen && !error && !cargando && (

                <>

                    <div className="nav nav-tabs mb-4 d-print-none">

                        {pestanas.map(([valor, nombre, icono]) => (

                            <button
                                key={valor}
                                type="button"
                                className={
                                    "nav-link " +
                                    (pestana === valor ? "active" : "")
                                }
                                onClick={() => setPestana(valor)}
                            >

                                <i className={
                                    "bi " + icono + " me-2"
                                }></i>

                                {nombre}

                            </button>

                        ))}

                    </div>

                    {pestana === "general" && (

                        <>

                            <div className="row g-3 mb-4">

                                <Indicador
                                    titulo="Habitaciones"
                                    valor={habitaciones.total}
                                    icono="bi-building"
                                    color="text-primary"
                                />

                                <Indicador
                                    titulo="Ocupación actual"
                                    valor={
                                        habitaciones.porcentajeOcupacion +
                                        "%"
                                    }
                                    icono="bi-bar-chart"
                                    color="text-primary"
                                />

                                <Indicador
                                    titulo="Ingresos netos acumulados"
                                    valor={moneda(finanzas.ingresosNetos)}
                                    icono="bi-wallet2"
                                    color="text-success"
                                />

                                <Indicador
                                    titulo="Reservas registradas"
                                    valor={estados.total}
                                    icono="bi-calendar-check"
                                    color="text-primary"
                                />

                            </div>

                            <div className="row g-4 mb-4">

                                <div className="col-lg-6">

                                    <Grafico
                                        titulo="Distribución actual de habitaciones"
                                        datos={datosHabitaciones}
                                        total={habitaciones.total}
                                    />

                                </div>

                                <div className="col-lg-6">

                                    <Grafico
                                        titulo="Reservas por estado"
                                        datos={datosReservas}
                                        total={estados.total}
                                    />

                                </div>

                                <div className="col-lg-6">

                                    <Grafico
                                        titulo="Estado actual de limpieza"
                                        datos={datosLimpieza}
                                        total={habitaciones.total}
                                    />

                                </div>

                                <div className="col-lg-6">

                                    <Grafico
                                        titulo="Gestión de novedades"
                                        datos={datosNovedades}
                                        total={novedades.total}
                                    />

                                </div>

                            </div>

                            <p className="text-muted">

                                La ocupación y limpieza corresponden
                                al estado actual de las habitaciones.
                                Los valores financieros son acumulados.

                            </p>

                        </>

                    )}

                    {pestana === "reservas" && (

                        <>

                            <div className="row g-3 mb-4">

                                <Indicador
                                    titulo="Total reservas"
                                    valor={estados.total}
                                    icono="bi-calendar"
                                    color="text-primary"
                                />

                                <Indicador
                                    titulo="Solicitadas"
                                    valor={estados.solicitadas}
                                    icono="bi-clock"
                                    color="text-warning"
                                />

                                <Indicador
                                    titulo="Confirmadas"
                                    valor={estados.confirmadas}
                                    icono="bi-check-circle"
                                    color="text-success"
                                />

                                <Indicador
                                    titulo="Canceladas"
                                    valor={estados.canceladas}
                                    icono="bi-x-circle"
                                    color="text-danger"
                                />

                            </div>

                            <section className="card shadow-sm mb-4">

                                <div className="card-body">

                                    <h3 className="h5">
                                        Reporte de reservas por período
                                    </h3>

                                    <p className="text-muted">

                                        Se consideran las reservas cuya
                                        fecha de entrada está dentro
                                        del período seleccionado.

                                    </p>

                                    <form
                                        onSubmit={generarReporte}
                                        className="row g-3 align-items-end"
                                    >

                                        <div className="col-md-5">

                                            <label
                                                htmlFor="desde"
                                                className="form-label"
                                            >
                                                Desde
                                            </label>

                                            <input
                                                id="desde"
                                                type="date"
                                                className="form-control"
                                                value={desde}
                                                onChange={e =>
                                                    cambiarFecha(
                                                        "desde",
                                                        e.target.value
                                                    )
                                                }
                                                disabled={consultando}
                                                required
                                            />

                                        </div>

                                        <div className="col-md-5">

                                            <label
                                                htmlFor="hasta"
                                                className="form-label"
                                            >
                                                Hasta
                                            </label>

                                            <input
                                                id="hasta"
                                                type="date"
                                                className="form-control"
                                                min={desde || undefined}
                                                value={hasta}
                                                onChange={e =>
                                                    cambiarFecha(
                                                        "hasta",
                                                        e.target.value
                                                    )
                                                }
                                                disabled={consultando}
                                                required
                                            />

                                        </div>

                                        <div className="col-md-2">

                                            <button
                                                type="submit"
                                                className="btn btn-dorado w-100"
                                                disabled={consultando}
                                            >
                                                {consultando
                                                    ? "Consultando..."
                                                    : "Generar"}
                                            </button>

                                        </div>

                                    </form>

                                    {errorPeriodo && (

                                        <div className="alert alert-danger mt-3 mb-0">

                                            {errorPeriodo}

                                        </div>

                                    )}

                                </div>

                            </section>

                            {periodo && (

                                <>

                                    <div className="row g-4 mb-4">

                                        <div className="col-lg-6">

                                            <Grafico
                                                titulo="Reservas del período por estado"
                                                datos={datosPeriodo}
                                                total={reservas.length}
                                            />

                                        </div>

                                        <div className="col-lg-6">

                                            <section className="card shadow-sm h-100">

                                                <div className="card-body">

                                                    <h3 className="h5">
                                                        Resumen del período
                                                    </h3>

                                                    <p className="text-muted">
                                                        {fechaVisible(periodo.desde)}
                                                        {" al "}
                                                        {fechaVisible(periodo.hasta)}
                                                    </p>

                                                    <hr />

                                                    <p>
                                                        Total de reservas:
                                                        {" "}
                                                        <strong>
                                                            {reservas.length}
                                                        </strong>
                                                    </p>

                                                    <p>
                                                        Reservas no canceladas:
                                                        {" "}
                                                        <strong>
                                                            {reservasNoCanceladas.length}
                                                        </strong>
                                                    </p>

                                                    <p className="text-muted mb-1">

                                                        Valor de reservas
                                                        no canceladas

                                                    </p>

                                                    <h3 className="text-primary">

                                                        {moneda(valorReservado)}

                                                    </h3>

                                                    <small className="text-muted">

                                                        Este monto no representa
                                                        pagos recibidos.

                                                    </small>

                                                </div>

                                            </section>

                                        </div>

                                    </div>

                                    <section className="card shadow-sm">

                                        <div className="card-body">

                                            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">

                                                <h3 className="h5 mb-0">

                                                    Detalle de reservas

                                                </h3>

                                                <button
                                                    type="button"
                                                    className="btn btn-success d-print-none"
                                                    onClick={descargarReservas}
                                                >
                                                    <i className="bi bi-download me-2"></i>
                                                    Exportar CSV
                                                </button>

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
                                                            <th>Estado</th>
                                                            <th>Total</th>
                                                        </tr>

                                                    </thead>

                                                    <tbody>

                                                        {reservas.map(r => (

                                                            <tr key={r.codigo}>

                                                                <td>{r.codigo}</td>

                                                                <td>
                                                                    {r.nombre} {r.apellido}
                                                                </td>

                                                                <td>{r.habitacion}</td>

                                                                <td>{fechaVisible(r.entrada)}</td>

                                                                <td>{fechaVisible(r.salida)}</td>

                                                                <td>{r.estado}</td>

                                                                <td>
                                                                    {moneda(r.total)}
                                                                </td>

                                                            </tr>

                                                        ))}

                                                        {reservas.length === 0 && (

                                                            <tr>

                                                                <td
                                                                    colSpan={7}
                                                                    className="text-center text-muted py-4"
                                                                >

                                                                    No existen reservas
                                                                    para este período.

                                                                </td>

                                                            </tr>

                                                        )}

                                                    </tbody>

                                                </table>

                                            </div>

                                        </div>

                                    </section>

                                </>
                            )}

                        </>

                    )}

                    {pestana === "finanzas" && (

                        <>

                            <div className="row g-3 mb-4">

                                <Indicador
                                    titulo="Ingresos registrados"
                                    valor={moneda(finanzas.ingresos)}
                                    icono="bi-cash-stack"
                                    color="text-success"
                                />

                                <Indicador
                                    titulo="Devoluciones"
                                    valor={moneda(finanzas.devoluciones)}
                                    icono="bi-arrow-return-left"
                                    color="text-danger"
                                />

                                <Indicador
                                    titulo="Ingresos netos"
                                    valor={moneda(finanzas.ingresosNetos)}
                                    icono="bi-wallet2"
                                    color="text-primary"
                                />

                                <Indicador
                                    titulo="Pagos registrados"
                                    valor={finanzas.cantidadPagos}
                                    icono="bi-credit-card"
                                    color="text-primary"
                                />

                            </div>

                            <div className="row g-4">

                                <div className="col-lg-7">

                                    <Grafico
                                        titulo="Movimientos financieros acumulados"
                                        datos={[
                                            {
                                                nombre: "Ingresos registrados",
                                                valor: finanzas.ingresos,
                                                color: "bg-success"
                                            },
                                            {
                                                nombre: "Devoluciones",
                                                valor: finanzas.devoluciones,
                                                color: "bg-danger"
                                            }
                                        ]}
                                        total={Math.max(
                                            finanzas.ingresos,
                                            finanzas.devoluciones
                                        )}
                                        formato={moneda}
                                    />

                                </div>

                                <div className="col-lg-5">

                                    <section className="card shadow-sm h-100">

                                        <div className="card-body">

                                            <h3 className="h5">
                                                Resumen financiero
                                            </h3>

                                            <hr />

                                            <p>

                                                Cantidad de pagos:
                                                {" "}
                                                <strong>
                                                    {finanzas.cantidadPagos}
                                                </strong>

                                            </p>

                                            <p>

                                                Cantidad de devoluciones:
                                                {" "}
                                                <strong>
                                                    {finanzas.cantidadDevoluciones}
                                                </strong>

                                            </p>

                                            <hr />

                                            <p className="text-muted mb-1">

                                                Ingresos menos devoluciones

                                            </p>

                                            <h3 className="text-success">

                                                {moneda(finanzas.ingresosNetos)}

                                            </h3>

                                            <small className="text-muted">

                                                No equivale a utilidad,
                                                porque no se han descontado
                                                los costos operacionales.

                                            </small>

                                        </div>

                                    </section>

                                </div>

                            </div>

                            <div className="alert alert-info mt-4">

                                Los montos corresponden a movimientos
                                registrados en el sistema de pagos simulado.
                                No representan transacciones bancarias reales.

                            </div>

                        </>

                    )}

                    {pestana === "operaciones" && (

                        <>

                            <div className="row g-3 mb-4">

                                <Indicador
                                    titulo="Limpiezas pendientes"
                                    valor={limpieza.pendientes}
                                    icono="bi-clock"
                                    color="text-warning"
                                />

                                <Indicador
                                    titulo="Limpiezas en proceso"
                                    valor={limpieza.enProceso}
                                    icono="bi-stars"
                                    color="text-primary"
                                />

                                <Indicador
                                    titulo="Habitaciones con limpieza completada"
                                    valor={limpieza.completadas}
                                    icono="bi-check-circle"
                                    color="text-success"
                                />

                                <Indicador
                                    titulo="Novedades pendientes"
                                    valor={novedades.pendientes}
                                    icono="bi-exclamation-circle"
                                    color="text-danger"
                                />

                            </div>

                            <div className="row g-4 mb-4">

                                <div className="col-lg-6">

                                    <Grafico
                                        titulo="Estado actual de limpieza"
                                        datos={datosLimpieza}
                                        total={habitaciones.total}
                                    />

                                </div>

                                <div className="col-lg-6">

                                    <Grafico
                                        titulo="Estado de novedades"
                                        datos={datosNovedades}
                                        total={novedades.total}
                                    />

                                </div>

                            </div>

                            <section className="card shadow-sm">

                                <div className="card-body">

                                    <h3 className="h5 mb-4">

                                        Indicadores operacionales

                                    </h3>

                                    <div className="row g-3">

                                        <div className="col-md-6">

                                            <div className="border rounded p-3 h-100">

                                                <p className="text-muted">

                                                    Habitaciones con
                                                    limpieza completada

                                                </p>

                                                <h2 className="text-success">

                                                    {porcentajeLimpieza}%

                                                </h2>

                                                <div
                                                    className="progress"
                                                    style={{ height: "12px" }}
                                                >

                                                    <div
                                                        className="progress-bar bg-success"
                                                        style={{
                                                            width:
                                                                porcentajeLimpieza +
                                                                "%"
                                                        }}
                                                    ></div>

                                                </div>

                                                <small className="text-muted d-block mt-2">

                                                    Indicador del estado
                                                    actual de las habitaciones.

                                                </small>

                                            </div>

                                        </div>

                                        <div className="col-md-6">

                                            <div className="border rounded p-3 h-100">

                                                <p className="text-muted">

                                                    Novedades resueltas

                                                </p>

                                                <h2 className="text-primary">

                                                    {porcentajeResolucion}%

                                                </h2>

                                                <div
                                                    className="progress"
                                                    style={{ height: "12px" }}
                                                >

                                                    <div
                                                        className="progress-bar bg-primary"
                                                        style={{
                                                            width:
                                                                porcentajeResolucion +
                                                                "%"
                                                        }}
                                                    ></div>

                                                </div>

                                                <small className="text-muted d-block mt-2">

                                                    {novedades.resueltas}
                                                    {" de "}
                                                    {novedades.total}
                                                    {" novedades registradas."}

                                                </small>

                                            </div>

                                        </div>

                                    </div>

                                </div>

                            </section>

                        </>

                    )}
                    {pestana === "costos" && (

                        <Page19 exportarCSV={exportarCSV} />

                    )}
                </>

            )}

            </div>
        </main>
    );
}