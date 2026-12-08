import React, { useEffect, useState } from "react";
import { api, personal } from "../services/api";

export default function Page10({ user }) {

    const esPersonalLimpieza = user?.rol === "LIMPIEZA";

    const [pestana, setPestana] = useState("limpieza");

    const [habitaciones, setHabitaciones] = useState([]);
    const [trabajadores, setTrabajadores] = useState([]);
    const [limpiezas, setLimpiezas] = useState({});
    const [novedades, setNovedades] = useState([]);

    const [habitacion, setHabitacion] = useState("");
    const [persona, setPersona] = useState("");

    const [habitacionNovedad, setHabitacionNovedad] = useState("");
    const [descripcion, setDescripcion] = useState("");

    const [filtroEstado, setFiltroEstado] = useState("Todos");
    const [filtroNovedad, setFiltroNovedad] = useState("Todos");
    const [busqueda, setBusqueda] = useState("");
    const [pagina, setPagina] = useState(1);
    const porPagina = 10;

    const [cargando, setCargando] = useState(false);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");

    async function cargarDatos() {

        const solicitudes = [
            api("/habitaciones/catalogo"),
            api("/limpieza"),
            api("/novedades")
        ];

        if (!esPersonalLimpieza) {

            solicitudes.push(
                personal("/limpieza")
            );
        }

        const resultados = await Promise.all(solicitudes);

        setHabitaciones(resultados[0]);
        setLimpiezas(resultados[1]);
        setNovedades(resultados[2]);

        if (!esPersonalLimpieza) {

            setTrabajadores(resultados[3]);
        }
    }

    async function actualizar() {

        setCargando(true);
        setError("");

        try {

            await cargarDatos();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/styles/RF08-Gestionar limpieza-estilos.css";
        document.head.appendChild(link);

        actualizar();

        return () => link.remove();

    }, []);

    useEffect(() => {
        setPagina(1);
    }, [busqueda, filtroEstado]);

    const habitacionesPermitidas = habitaciones.filter(h =>
        Object.prototype.hasOwnProperty.call(
            limpiezas,
            h.codigo
        )
    );

    const habitacionesFiltradas = habitacionesPermitidas.filter(h => {

        const texto = busqueda.trim().toLowerCase();

        const coincideTexto =
            h.codigo.toLowerCase().includes(texto) ||
            h.nombre.toLowerCase().includes(texto);

        const coincideEstado =
            filtroEstado === "Todos" ||
            limpiezas[h.codigo]?.estado === filtroEstado;

        return coincideTexto && coincideEstado;
    });

    const totalPaginas = Math.max(1, Math.ceil(habitacionesFiltradas.length / porPagina));
    const paginaActual = Math.min(pagina, totalPaginas);
    const habitacionesVisibles = habitacionesFiltradas.slice(
        (paginaActual - 1) * porPagina,
        paginaActual * porPagina
    );

    const pendientes = habitacionesPermitidas.filter(h =>
        limpiezas[h.codigo]?.estado === "Pendiente"
    ).length;

    const enLimpieza = habitacionesPermitidas.filter(h =>
        limpiezas[h.codigo]?.estado === "En limpieza"
    ).length;

    const completadas = habitacionesPermitidas.filter(h =>
        limpiezas[h.codigo]?.estado === "Completada"
    ).length;

    const novedadesFiltradas = novedades.filter(n =>
        filtroNovedad === "Todos" ||
        n.estado === filtroNovedad
    );

    function nombreHabitacion(codigo) {

        return habitaciones.find(
            h => h.codigo === codigo
        )?.nombre || codigo;
    }

    function nombrePersona(email) {

        if (!email) {

            return "Sin asignar";
        }

        return trabajadores.find(
            trabajador => trabajador.email === email
        )?.nombre || email;
    }

    function seleccionarHabitacion(codigo) {

        setHabitacion(codigo);
        setPersona(limpiezas[codigo]?.persona || "");
        setError("");
        setMensaje("");
    }

    async function asignarLimpieza(e) {

        e.preventDefault();

        if (cargando || esPersonalLimpieza) {

            return;
        }

        setError("");
        setMensaje("");

        if (!habitacion || !persona) {

            setError(
                "Selecciona una habitación y una persona."
            );

            return;
        }

        const cuarto = habitacionesPermitidas.find(
            h => h.codigo === habitacion
        );

        if (!cuarto || cuarto.estado === "Ocupada") {

            setError(
                "No se puede asignar limpieza a una habitación ocupada."
            );

            return;
        }

        if (!trabajadores.some(
            trabajador => trabajador.email === persona
        )) {

            setError(
                "Selecciona un trabajador de limpieza válido."
            );

            return;
        }

        setCargando(true);

        try {

            const actualizadas = await api(
                "/limpieza/" +
                encodeURIComponent(habitacion),
                "PUT",
                {
                    persona,
                    estado: "En limpieza"
                }
            );

            setLimpiezas(actualizadas);

            setMensaje(
                "Limpieza asignada correctamente."
            );

            setHabitacion("");
            setPersona("");

            await cargarDatos();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function completarLimpieza(codigo) {

        if (
            cargando ||
            limpiezas[codigo]?.estado !== "En limpieza"
        ) {

            return;
        }

        if (!window.confirm(
            "¿Confirmas que la habitación " +
            codigo +
            " está limpia y preparada?"
        )) {

            return;
        }

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            const actualizadas = await api(
                "/limpieza/" +
                encodeURIComponent(codigo),
                "PUT",
                {
                    persona: limpiezas[codigo]?.persona || "",
                    estado: "Completada"
                }
            );

            setLimpiezas(actualizadas);

            setMensaje(
                "Limpieza completada. La habitación está disponible."
            );

            await cargarDatos();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function registrarNovedad(e) {

        e.preventDefault();

        if (cargando) {

            return;
        }

        setError("");
        setMensaje("");

        const texto = descripcion.trim();

        if (!habitacionNovedad) {

            setError("Selecciona una habitación.");

            return;
        }

        if (texto.length < 5 || texto.length > 500) {

            setError(
                "La descripción debe tener entre 5 y 500 caracteres."
            );

            return;
        }

        setCargando(true);

        try {

            await api(
                "/novedades",
                "POST",
                {
                    habitacion: habitacionNovedad,
                    descripcion: texto
                }
            );

            setHabitacionNovedad("");
            setDescripcion("");

            setMensaje(
                "Novedad registrada correctamente."
            );

            await cargarDatos();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function resolverNovedad(novedad) {

        if (
            esPersonalLimpieza ||
            cargando ||
            novedad.estado !== "Pendiente"
        ) {

            return;
        }

        if (!window.confirm(
            "¿Deseas marcar esta novedad como resuelta?"
        )) {

            return;
        }

        setCargando(true);
        setError("");
        setMensaje("");

        try {

            await api(
                "/novedades/" +
                novedad.id +
                "/resolver",
                "PUT"
            );

            setMensaje(
                "Novedad resuelta correctamente."
            );

            await cargarDatos();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    function cambiarPestana(valor) {

        setPestana(valor);
        setError("");
        setMensaje("");
    }

    return (

        <main className="hotel-limpieza">

            <section className="limpieza-banner">
                <div className="container-fluid px-lg-5">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div>
                            <span>PORTAL DEL PERSONAL · OPERACIONES</span>
                            <h1>{esPersonalLimpieza ? "Mis tareas de limpieza" : "Gestión de limpieza"}</h1>
                            <p>{esPersonalLimpieza
                                ? "Consulta tus asignaciones y reporta novedades."
                                : "Administra la preparación de las habitaciones del hotel."}</p>
                        </div>
                        <button type="button" className="btn btn-dorado" onClick={actualizar} disabled={cargando}>
                            <i className="bi bi-arrow-clockwise me-2"></i>
                            {cargando ? "Actualizando..." : "Actualizar"}
                        </button>
                    </div>
                </div>
            </section>

            <div className="container-fluid px-lg-5 limpieza-contenido">

                <div className="row g-3 mb-4">

                    {[
                        ["Pendientes", pendientes, "bi-clock", "text-warning"],
                        ["En limpieza", enLimpieza, "bi-stars", "text-primary"],
                        ["Completadas", completadas, "bi-check-circle", "text-success"],
                        [
                            "Novedades pendientes",
                            novedades.filter(n =>
                                n.estado === "Pendiente"
                            ).length,
                            "bi-exclamation-circle",
                            "text-danger"
                        ]
                    ].map(([titulo, cantidad, icono, color]) => (

                        <div
                            className="col-6 col-lg-3"
                            key={titulo}
                        >

                            <div className="card limpieza-indicador h-100">

                                <div className="card-body d-flex align-items-center justify-content-between">

                                    <div>

                                        <p className="text-muted mb-2">
                                            {titulo}
                                        </p>

                                        <h3 className="mb-0">
                                            {cargando || error ? "—" : cantidad}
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

                    ))}

                </div>

                <div className="nav nav-tabs mb-4">

                    <button
                        type="button"
                        className={
                            "nav-link " +
                            (pestana === "limpieza" ? "active" : "")
                        }
                        onClick={() =>
                            cambiarPestana("limpieza")
                        }
                    >
                        <i className="bi bi-stars me-2"></i>
                        Limpieza
                    </button>

                    <button
                        type="button"
                        className={
                            "nav-link " +
                            (pestana === "novedades" ? "active" : "")
                        }
                        onClick={() =>
                            cambiarPestana("novedades")
                        }
                    >
                        <i className="bi bi-clipboard-check me-2"></i>
                        Novedades
                    </button>

                </div>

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
                        {mensaje}
                    </div>

                )}

                {pestana === "limpieza" && (

                    <>

                        {!esPersonalLimpieza && (

                            <section className="card shadow-sm mb-4">

                                <div className="card-body">

                                    <h3>Asignar limpieza</h3>

                                    <form
                                        onSubmit={asignarLimpieza}
                                        className="row g-3 align-items-end mt-1"
                                    >

                                        <div className="col-md-5">

                                            <label
                                                htmlFor="limpiezaHabitacion"
                                                className="form-label"
                                            >
                                                Habitación
                                            </label>

                                            <select
                                                id="limpiezaHabitacion"
                                                className="form-select"
                                                value={habitacion}
                                                onChange={e =>
                                                    seleccionarHabitacion(
                                                        e.target.value
                                                    )
                                                }
                                                required
                                                disabled={cargando}
                                            >

                                                <option value="">
                                                    Selecciona una habitación
                                                </option>

                                                {habitacionesPermitidas
                                                    .filter(h =>
                                                        h.estado !== "Ocupada"
                                                    )
                                                    .map(h => (

                                                        <option
                                                            key={h.codigo}
                                                            value={h.codigo}
                                                        >
                                                            {h.codigo} — {h.nombre}
                                                        </option>

                                                    ))}

                                            </select>

                                        </div>

                                        <div className="col-md-5">

                                            <label
                                                htmlFor="trabajadorLimpieza"
                                                className="form-label"
                                            >
                                                Personal de limpieza
                                            </label>

                                            <select
                                                id="trabajadorLimpieza"
                                                className="form-select"
                                                value={persona}
                                                onChange={e =>
                                                    setPersona(e.target.value)
                                                }
                                                disabled={cargando}
                                                required
                                            >

                                                <option value="">
                                                    Selecciona una persona
                                                </option>

                                                {trabajadores.map(trabajador => (

                                                    <option
                                                        key={trabajador.email}
                                                        value={trabajador.email}
                                                    >
                                                        {trabajador.nombre}
                                                    </option>

                                                ))}

                                            </select>

                                        </div>

                                        <div className="col-md-2">

                                            <button
                                                type="submit"
                                                className="btn btn-dorado w-100"
                                                disabled={cargando}
                                            >
                                                Asignar
                                            </button>

                                        </div>

                                    </form>

                                </div>

                            </section>

                        )}

                        <section className="card shadow-sm">

                            <div className="card-body">

                                <h3>
                                    {esPersonalLimpieza
                                        ? "Habitaciones asignadas"
                                        : "Estado de las habitaciones"}
                                </h3>

                                <div className="row g-3 my-3">

                                    <div className="col-md-8">

                                        <label
                                            htmlFor="buscarLimpieza"
                                            className="form-label"
                                        >
                                            Buscar habitación
                                        </label>

                                        <input
                                            id="buscarLimpieza"
                                            className="form-control"
                                            placeholder="Código o nombre"
                                            value={busqueda}
                                            onChange={e =>
                                                setBusqueda(e.target.value)
                                            }
                                        />

                                    </div>

                                    <div className="col-md-4">

                                        <label
                                            htmlFor="filtroLimpieza"
                                            className="form-label"
                                        >
                                            Estado de limpieza
                                        </label>

                                        <select
                                            id="filtroLimpieza"
                                            className="form-select"
                                            value={filtroEstado}
                                            onChange={e =>
                                                setFiltroEstado(e.target.value)
                                            }
                                        >

                                            <option value="Todos">
                                                Todos
                                            </option>

                                            <option value="Pendiente">
                                                Pendiente
                                            </option>

                                            <option value="En limpieza">
                                                En limpieza
                                            </option>

                                            <option value="Completada">
                                                Completada
                                            </option>

                                        </select>

                                    </div>

                                </div>

                                <div className="table-responsive">

                                    <table className="table table-striped align-middle">

                                        <thead>

                                            <tr>
                                                <th>Código</th>
                                                <th>Habitación</th>
                                                <th>Responsable</th>
                                                <th>Limpieza</th>
                                                <th>Acciones</th>
                                            </tr>

                                        </thead>

                                        <tbody>

                                            {habitacionesVisibles.map(h => {

                                                const datos = limpiezas[h.codigo];

                                                return (

                                                    <tr key={h.codigo}>

                                                        <td>{h.codigo}</td>

                                                        <td>{h.nombre}</td>

                                                        <td>
                                                            {nombrePersona(datos.persona)}
                                                        </td>

                                                        <td>

                                                            <span className={
                                                                "badge " +
                                                                (
                                                                    datos.estado === "Completada"
                                                                        ? "bg-success"
                                                                        : datos.estado === "En limpieza"
                                                                            ? "bg-primary"
                                                                            : "bg-warning text-dark"
                                                                )
                                                            }>
                                                                {datos.estado}
                                                            </span>

                                                        </td>

                                                        <td>

                                                            <div className="d-flex flex-wrap gap-2">

                                                                {datos.estado === "En limpieza" && (

                                                                    <button
                                                                        type="button"
                                                                        className="btn btn-sm btn-success"
                                                                        onClick={() =>
                                                                            completarLimpieza(h.codigo)
                                                                        }
                                                                        disabled={cargando}
                                                                    >
                                                                        Completar
                                                                    </button>

                                                                )}

                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-outline-primary"
                                                                    onClick={() => {

                                                                        setHabitacionNovedad(h.codigo);
                                                                        cambiarPestana("novedades");
                                                                    }}
                                                                >
                                                                    Reportar novedad
                                                                </button>

                                                            </div>

                                                        </td>

                                                    </tr>
                                                );
                                            })}

                                            {habitacionesFiltradas.length === 0 && (

                                                <tr>

                                                    <td
                                                        colSpan="5"
                                                        className="text-center text-muted py-4"
                                                    >
                                                        {cargando
                                                            ? "Cargando habitaciones..."
                                                            : "No existen habitaciones para mostrar."}
                                                    </td>

                                                </tr>

                                            )}

                                        </tbody>

                                    </table>

                                </div>

                                <div className="limpieza-paginacion">
                                    <p className="text-muted mb-0">
                                        {habitacionesFiltradas.length === 0
                                            ? "0 habitaciones encontradas"
                                            : `Mostrando ${(paginaActual - 1) * porPagina + 1}–${Math.min(paginaActual * porPagina, habitacionesFiltradas.length)} de ${habitacionesFiltradas.length} habitaciones`}
                                    </p>
                                    <div className="d-flex align-items-center gap-3">
                                        <button type="button" className="btn btn-outline-primary" disabled={paginaActual === 1} onClick={() => setPagina(paginaActual - 1)}>
                                            <i className="bi bi-chevron-left me-1"></i>Anterior
                                        </button>
                                        <span>{paginaActual} / {totalPaginas}</span>
                                        <button type="button" className="btn btn-outline-primary" disabled={paginaActual === totalPaginas} onClick={() => setPagina(paginaActual + 1)}>
                                            Siguiente<i className="bi bi-chevron-right ms-1"></i>
                                        </button>
                                    </div>
                                </div>

                            </div>

                        </section>

                    </>
                )}

                {pestana === "novedades" && (

                    <>

                        <section className="card shadow-sm mb-4">

                            <div className="card-body">

                                <h3>Registrar novedad</h3>

                                <p className="text-muted">
                                    Reporta daños, problemas de mantenimiento
                                    u otras situaciones detectadas en las habitaciones.
                                </p>

                                <form
                                    onSubmit={registrarNovedad}
                                    className="row g-3"
                                >

                                    <div className="col-md-6">

                                        <label
                                            htmlFor="novedadHabitacion"
                                            className="form-label"
                                        >
                                            Habitación
                                        </label>

                                        <select
                                            id="novedadHabitacion"
                                            className="form-select"
                                            value={habitacionNovedad}
                                            onChange={e =>
                                                setHabitacionNovedad(
                                                    e.target.value
                                                )
                                            }
                                            required
                                            disabled={cargando}
                                        >

                                            <option value="">
                                                Selecciona habitación
                                            </option>

                                            {habitacionesPermitidas.map(h => (

                                                <option
                                                    key={h.codigo}
                                                    value={h.codigo}
                                                >
                                                    {h.codigo} — {h.nombre}
                                                </option>

                                            ))}

                                        </select>

                                    </div>

                                    <div className="col-12">

                                        <label
                                            htmlFor="descripcionNovedad"
                                            className="form-label"
                                        >
                                            Descripción de la novedad
                                        </label>

                                        <textarea
                                            id="descripcionNovedad"
                                            className="form-control"
                                            rows={4}
                                            placeholder="Describe el problema encontrado..."
                                            value={descripcion}
                                            onChange={e =>
                                                setDescripcion(e.target.value)
                                            }
                                            minLength={5}
                                            maxLength={500}
                                            disabled={cargando}
                                            required
                                        />

                                        <div className="form-text text-end">

                                            {descripcion.length}/500 caracteres

                                        </div>

                                    </div>

                                    <div className="col-12">

                                        <button
                                            type="submit"
                                            className="btn btn-dorado"
                                            disabled={cargando}
                                        >
                                            Registrar novedad
                                        </button>

                                    </div>

                                </form>

                            </div>

                        </section>

                        <section className="card shadow-sm">

                            <div className="card-body">

                                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                                    <h3 className="mb-0">
                                        {esPersonalLimpieza
                                            ? "Mis novedades"
                                            : "Novedades registradas"}
                                    </h3>

                                    <select
                                        className="form-select w-auto"
                                        aria-label="Filtrar novedades"
                                        value={filtroNovedad}
                                        onChange={e =>
                                            setFiltroNovedad(e.target.value)
                                        }
                                    >

                                        <option value="Todos">
                                            Todas
                                        </option>

                                        <option value="Pendiente">
                                            Pendientes
                                        </option>

                                        <option value="Resuelta">
                                            Resueltas
                                        </option>

                                    </select>

                                </div>

                                <div className="table-responsive">

                                    <table className="table table-striped align-middle">

                                        <thead>

                                            <tr>
                                                <th>Número</th>
                                                <th>Habitación</th>
                                                <th>Descripción</th>
                                                <th>Responsable</th>
                                                <th>Fecha</th>
                                                <th>Estado</th>

                                                {!esPersonalLimpieza && (
                                                    <th>Acciones</th>
                                                )}

                                            </tr>

                                        </thead>

                                        <tbody>

                                            {novedadesFiltradas.map(novedad => (

                                                <tr key={novedad.id}>

                                                    <td>{novedad.id}</td>

                                                    <td>

                                                        {novedad.habitacion}

                                                        <small className="d-block text-muted">
                                                            {nombreHabitacion(
                                                                novedad.habitacion
                                                            )}
                                                        </small>

                                                    </td>

                                                    <td>{novedad.descripcion}</td>

                                                    <td>
                                                        {nombrePersona(
                                                            novedad.responsable
                                                        )}
                                                    </td>

                                                    <td>

                                                        {new Date(novedad.fecha).toLocaleDateString("es-CL", {
                                                            day: "2-digit", month: "2-digit", year: "numeric"
                                                        })}
                                                        {" "}
                                                        {new Date(novedad.fecha).toLocaleTimeString("es-CL", {
                                                            hour: "2-digit", minute: "2-digit", hour12: false
                                                        })}

                                                    </td>

                                                    <td>

                                                        <span className={
                                                            "badge " +
                                                            (
                                                                novedad.estado === "Resuelta"
                                                                    ? "bg-success"
                                                                    : "bg-warning text-dark"
                                                            )
                                                        }>
                                                            {novedad.estado}
                                                        </span>

                                                    </td>

                                                    {!esPersonalLimpieza && (

                                                        <td>

                                                            {novedad.estado === "Pendiente" && (

                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-success"
                                                                    onClick={() =>
                                                                        resolverNovedad(novedad)
                                                                    }
                                                                    disabled={cargando}
                                                                >
                                                                    Resolver
                                                                </button>

                                                            )}

                                                        </td>

                                                    )}

                                                </tr>

                                            ))}

                                            {novedadesFiltradas.length === 0 && (

                                                <tr>

                                                    <td
                                                        colSpan={
                                                            esPersonalLimpieza
                                                                ? 6
                                                                : 7
                                                        }
                                                        className="text-center text-muted py-4"
                                                    >
                                                        No existen novedades para mostrar.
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

            </div>
        </main>
    );
}