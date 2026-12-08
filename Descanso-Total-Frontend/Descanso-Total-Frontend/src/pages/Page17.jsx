import React, { useState, useEffect } from "react";
import { api } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const inicial = {
    codigo: "",
    clave: "",
    nombre: "",
    capacidad: "1",
    precio: ""
};

const estados = [
    "Disponible",
    "Ocupada",
    "En limpieza"
];

const colores = {
    Disponible: "bg-success",
    Ocupada: "bg-danger",
    "En limpieza": "bg-warning text-dark"
};

export default function Page17() {

    const [habitaciones, setHabitaciones] = useState([]);
    const [form, setForm] = useState({ ...inicial });

    const [busqueda, setBusqueda] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("");
    const [filtroCapacidad, setFiltroCapacidad] = useState("");

    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [editando, setEditando] = useState(false);
    const [codigoOriginal, setCodigoOriginal] = useState("");

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    const [pagina, setPagina] = useState(1);

    const porPagina = 10;

    async function cargarHabitaciones() {

        const datos = await api("/habitaciones");

        setHabitaciones(datos);
    }

    async function actualizarListado() {

        setCargando(true);
        setError("");

        try {

            await cargarHabitaciones();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/styles/Administracion-estilos.css";
        document.head.appendChild(link);

        actualizarListado();

        return () => link.remove();

    }, []);

    useEffect(() => {

        setPagina(1);

    }, [
        busqueda,
        filtroEstado,
        filtroCapacidad
    ]);

    function nuevaHabitacion() {

        setForm({ ...inicial });
        setEditando(false);
        setCodigoOriginal("");
        setMostrarFormulario(true);
        setError("");
        setMensaje("");
    }

    async function editarHabitacion(habitacion) {

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            const datos = await api(
                "/habitaciones/" +
                encodeURIComponent(habitacion.codigo)
            );

            setForm({
                codigo: datos.codigo,
                clave: datos.clave,
                nombre: datos.nombre,
                capacidad: datos.capacidad,
                precio: datos.precio
            });

            setCodigoOriginal(datos.codigo);
            setEditando(true);
            setMostrarFormulario(true);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    function cerrarFormulario() {

        setForm({ ...inicial });
        setMostrarFormulario(false);
        setEditando(false);
        setCodigoOriginal("");
        setError("");
    }

    function cambiar(campo, valor) {

        setForm(anterior => ({
            ...anterior,
            [campo]: valor
        }));

        setError("");
    }

    async function guardar(e) {

        e.preventDefault();

        if (cargando) {
            return;
        }

        setError("");
        setMensaje("");

        const codigo = form.codigo.trim().toUpperCase();
        const clave = form.clave.trim();
        const nombre = form.nombre.trim();
        const capacidad = Number(form.capacidad);
        const precio = Number(form.precio);

        if (!/^HAB[0-9]{3,}$/.test(codigo)) {

            setError(
                "El código debe tener el formato HAB001."
            );

            return;
        }

        if (!clave || !nombre) {

            setError(
                "El nombre y el identificador interno son obligatorios."
            );

            return;
        }

        if (
            !Number.isSafeInteger(capacidad) ||
            capacidad < 1 ||
            capacidad > 2147483647
        ) {

            setError(
                "Ingresa una capacidad válida."
            );

            return;
        }

        if (
            !Number.isSafeInteger(precio) ||
            precio < 1
        ) {

            setError(
                "Ingresa un precio por noche válido."
            );

            return;
        }

        const datos = {
            codigo,
            clave,
            nombre,
            capacidad,
            precio
        };

        setCargando(true);

        try {

            if (editando) {

                await api(
                    "/habitaciones/" +
                    encodeURIComponent(codigoOriginal),
                    "PUT",
                    datos
                );

                setMensaje(
                    "Habitación actualizada correctamente."
                );

            } else {

                await api(
                    "/habitaciones",
                    "POST",
                    datos
                );

                setMensaje(
                    "Habitación registrada correctamente."
                );
            }

            cerrarFormulario();

            await cargarHabitaciones();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function eliminar(habitacion) {

        if (
            cargando ||
            habitacion.estado !== "Disponible" ||
            habitacion.limpieza !== "Completada"
        ) {

            return;
        }

        const confirmar = window.confirm(
            "¿Deseas eliminar la habitación " +
            habitacion.nombre + "?"
        );

        if (!confirmar) {
            return;
        }

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            await api(
                "/habitaciones/" +
                encodeURIComponent(habitacion.codigo),
                "DELETE"
            );

            if (codigoOriginal === habitacion.codigo) {

                cerrarFormulario();
            }

            setMensaje(
                "Habitación eliminada correctamente."
            );

            await cargarHabitaciones();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    const habitacionesFiltradas = habitaciones.filter(h => {

        const texto = busqueda.trim().toLowerCase();

        const coincideTexto =
            h.codigo.toLowerCase().includes(texto) ||
            h.nombre.toLowerCase().includes(texto) ||
            h.clave.toLowerCase().includes(texto);

        const coincideEstado =
            !filtroEstado ||
            h.estado === filtroEstado;

        const coincideCapacidad =
            !filtroCapacidad ||
            h.capacidad >= Number(filtroCapacidad);

        return coincideTexto &&
            coincideEstado &&
            coincideCapacidad;
    });

    const totalPaginas = Math.max(
        1,
        Math.ceil(
            habitacionesFiltradas.length / porPagina
        )
    );

    const paginaActual = Math.min(
        pagina,
        totalPaginas
    );

    const habitacionesPagina = habitacionesFiltradas.slice(
        (paginaActual - 1) * porPagina,
        paginaActual * porPagina
    );

    const disponibles = habitaciones.filter(
        h => h.estado === "Disponible"
    ).length;

    const ocupadas = habitaciones.filter(
        h => h.estado === "Ocupada"
    ).length;

    const enLimpieza = habitaciones.filter(
        h => h.estado === "En limpieza"
    ).length;

    return (

        <main className="hotel-administracion">

            <section className="administracion-banner">
                <div className="container-fluid px-lg-5">

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <span className="administracion-etiqueta">PORTAL DEL PERSONAL · ADMINISTRACIÓN</span>
                    <h1>Administración de habitaciones</h1>

                    <p className="text-muted mb-0">
                        Gestiona las habitaciones de
                        Hotel Descanso Total.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn btn-dorado"
                    onClick={nuevaHabitacion}
                    disabled={cargando}
                >
                    <i className="bi bi-plus-circle me-2"></i>
                    Nueva habitación
                </button>

            </div>

                </div>
            </section>

            <div className="container-fluid px-lg-5 administracion-contenido">

            <div className="row g-3 mb-4">

                {[
                    [
                        "Total habitaciones",
                        habitaciones.length,
                        "bi-door-open",
                        "text-primary"
                    ],
                    [
                        "Disponibles",
                        disponibles,
                        "bi-check-circle",
                        "text-success"
                    ],
                    [
                        "Ocupadas",
                        ocupadas,
                        "bi-person-fill",
                        "text-danger"
                    ],
                    [
                        "En limpieza",
                        enLimpieza,
                        "bi-stars",
                        "text-warning"
                    ]
                ].map(([titulo, cantidad, icono, color]) => (

                    <div
                        className="col-6 col-lg-3"
                        key={titulo}
                    >

                        <div className="card administracion-indicador h-100">

                            <div className="card-body">

                                <div className="d-flex justify-content-between align-items-center">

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

                    </div>

                ))}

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

            {mostrarFormulario && (

                <section className="card shadow-sm mb-4">

                    <div className="card-header">

                        <h4 className="mb-0">

                            {editando
                                ? "Editar habitación"
                                : "Registrar habitación"}

                        </h4>

                    </div>

                    <div className="card-body">

                        <form
                            onSubmit={guardar}
                            className="row g-3"
                        >

                            <div className="col-md-6">

                                <label
                                    htmlFor="habCodigo"
                                    className="form-label"
                                >
                                    Código de habitación
                                </label>

                                <input
                                    id="habCodigo"
                                    className={
                                        "form-control" +
                                        (editando
                                            ? " bg-body-secondary"
                                            : "")
                                    }
                                    value={form.codigo}
                                    placeholder="HAB081"
                                    onChange={e =>
                                        cambiar(
                                            "codigo",
                                            e.target.value.toUpperCase()
                                        )
                                    }
                                    disabled={editando || cargando}
                                    required
                                />

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="habClave"
                                    className="form-label"
                                >
                                    Identificador interno
                                </label>

                                <input
                                    id="habClave"
                                    className="form-control"
                                    value={form.clave}
                                    placeholder="doble-81"
                                    onChange={e =>
                                        cambiar(
                                            "clave",
                                            e.target.value
                                        )
                                    }
                                    disabled={cargando}
                                    required
                                />

                                <div className="form-text">
                                    Identificador único de la habitación.
                                </div>

                            </div>

                            <div className="col-12">

                                <label
                                    htmlFor="habNombre"
                                    className="form-label"
                                >
                                    Nombre de habitación
                                </label>

                                <input
                                    id="habNombre"
                                    className="form-control"
                                    value={form.nombre}
                                    placeholder="Habitación Doble 081"
                                    onChange={e =>
                                        cambiar(
                                            "nombre",
                                            e.target.value
                                        )
                                    }
                                    disabled={cargando}
                                    required
                                />

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="habCapacidad"
                                    className="form-label"
                                >
                                    Capacidad de huéspedes
                                </label>

                                <input
                                    id="habCapacidad"
                                    type="number"
                                    min="1"
                                    step="1"
                                    className="form-control"
                                    value={form.capacidad}
                                    onChange={e =>
                                        cambiar(
                                            "capacidad",
                                            e.target.value
                                        )
                                    }
                                    disabled={cargando}
                                    required
                                />

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="habPrecio"
                                    className="form-label"
                                >
                                    Precio por noche (CLP)
                                </label>

                                <div className="input-group">

                                    <span className="input-group-text">
                                        $
                                    </span>

                                    <input
                                        id="habPrecio"
                                        type="number"
                                        min="1"
                                        step="1"
                                        className="form-control"
                                        value={form.precio}
                                        placeholder="85000"
                                        onChange={e =>
                                            cambiar(
                                                "precio",
                                                e.target.value
                                            )
                                        }
                                        disabled={cargando}
                                        required
                                    />

                                </div>

                            </div>

                            {editando && (

                                <div className="col-12">

                                    <div className="alert alert-info mb-0">

                                        Las habitaciones con reservas
                                        registradas no permiten modificar
                                        su nombre ni identificador interno.

                                    </div>

                                </div>
                            )}

                            <div className="col-12 d-flex flex-wrap gap-2 mt-4">

                                <button
                                    type="submit"
                                    className="btn btn-success"
                                    disabled={cargando}
                                >
                                    {cargando
                                        ? "Guardando..."
                                        : editando
                                            ? "Guardar cambios"
                                            : "Registrar habitación"}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={cerrarFormulario}
                                    disabled={cargando}
                                >
                                    Cancelar
                                </button>

                            </div>

                        </form>

                    </div>

                </section>

            )}

            <section className="card shadow-sm">

                <div className="card-body">

                    <h3>Habitaciones registradas</h3>

                    <div className="row g-3 align-items-end my-3">

                        <div className="col-md-4">

                            <label
                                htmlFor="buscarHabitacion"
                                className="form-label"
                            >
                                Buscar habitación
                            </label>

                            <input
                                id="buscarHabitacion"
                                className="form-control"
                                placeholder="Código o nombre"
                                value={busqueda}
                                onChange={e =>
                                    setBusqueda(e.target.value)
                                }
                            />

                        </div>

                        <div className="col-md-3">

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

                                <option value="">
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

                        <div className="col-md-3">

                            <label
                                htmlFor="filtroCapacidad"
                                className="form-label"
                            >
                                Capacidad mínima
                            </label>

                            <input
                                id="filtroCapacidad"
                                type="number"
                                min="1"
                                step="1"
                                className="form-control"
                                placeholder="Cualquiera"
                                value={filtroCapacidad}
                                onChange={e =>
                                    setFiltroCapacidad(e.target.value)
                                }
                            />

                        </div>

                        <div className="col-md-2">

                            <button
                                type="button"
                                className="btn btn-outline-primary w-100"
                                onClick={actualizarListado}
                                disabled={cargando}
                            >
                                <i className="bi bi-arrow-clockwise me-1"></i>
                                Actualizar
                            </button>

                        </div>

                    </div>

                    <div className="table-responsive">

                        <table className="table table-striped align-middle">

                            <thead>

                                <tr>
                                    <th>Código</th>
                                    <th>Habitación</th>
                                    <th>Capacidad</th>
                                    <th>Precio/noche</th>
                                    <th>Estado</th>
                                    <th>Limpieza</th>
                                    <th>Acciones</th>
                                </tr>

                            </thead>

                            <tbody>

                                {habitacionesPagina.map(h => (

                                    <tr key={h.codigo}>

                                        <td>{h.codigo}</td>

                                        <td>{h.nombre}</td>

                                        <td>

                                            <i className="bi bi-people me-2"></i>

                                            {h.capacidad}

                                        </td>

                                        <td>
                                            {moneda(h.precio)}
                                        </td>

                                        <td>

                                            <span className={
                                                "badge " +
                                                (
                                                    colores[h.estado] ||
                                                    "bg-secondary"
                                                )
                                            }>
                                                {h.estado}
                                            </span>

                                        </td>

                                        <td>
                                            {h.limpieza}
                                        </td>

                                        <td>

                                            <div className="d-flex flex-wrap gap-2">

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() =>
                                                        editarHabitacion(h)
                                                    }
                                                    disabled={cargando}
                                                >
                                                    <i className="bi bi-pencil me-1"></i>
                                                    Editar
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() =>
                                                        eliminar(h)
                                                    }
                                                    disabled={
                                                        cargando ||
                                                        h.estado !== "Disponible" ||
                                                        h.limpieza !== "Completada"
                                                    }
                                                >
                                                    <i className="bi bi-trash me-1"></i>
                                                    Eliminar
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                {habitacionesPagina.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan="7"
                                            className="text-center text-muted py-4"
                                        >
                                            {cargando
                                                ? "Cargando habitaciones..."
                                                : "No se encontraron habitaciones."}
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-3">

                        <p className="text-muted mb-0">

                            {habitacionesFiltradas.length > 0

                                ? (
                                    "Mostrando " +
                                    (
                                        (paginaActual - 1) *
                                        porPagina + 1
                                    ) +
                                    " a " +
                                    Math.min(
                                        paginaActual * porPagina,
                                        habitacionesFiltradas.length
                                    ) +
                                    " de " +
                                    habitacionesFiltradas.length +
                                    " habitaciones."
                                )

                                : "0 habitaciones."
                            }

                        </p>

                        <nav aria-label="Páginas de habitaciones">

                            <ul className="pagination mb-0">

                                <li className="page-item">

                                    <button
                                        type="button"
                                        className="page-link"
                                        disabled={paginaActual === 1}
                                        onClick={() =>
                                            setPagina(paginaActual - 1)
                                        }
                                    >
                                        Anterior
                                    </button>

                                </li>

                                <li className="page-item active">

                                    <span className="page-link">
                                        {paginaActual} / {totalPaginas}
                                    </span>

                                </li>

                                <li className="page-item">

                                    <button
                                        type="button"
                                        className="page-link"
                                        disabled={
                                            paginaActual === totalPaginas
                                        }
                                        onClick={() =>
                                            setPagina(paginaActual + 1)
                                        }
                                    >
                                        Siguiente
                                    </button>

                                </li>

                            </ul>

                        </nav>

                    </div>

                </div>

            </section>

            </div>
        </main>
    );
}