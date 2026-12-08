import React, { useState, useEffect } from "react";
import { api } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const inicial = {
    codigo: "",
    nombre: "",
    precio: ""
};

export default function Page18() {

    const [servicios, setServicios] = useState([]);
    const [form, setForm] = useState({ ...inicial });

    const [busqueda, setBusqueda] = useState("");
    const [orden, setOrden] = useState("codigo");

    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [editando, setEditando] = useState(false);
    const [codigoOriginal, setCodigoOriginal] = useState("");

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    async function cargarServicios() {

        const datos = await api("/servicios");

        setServicios(datos);
    }

    async function actualizarListado() {

        setCargando(true);
        setError("");

        try {

            await cargarServicios();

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

    function nuevoServicio() {

        setForm({ ...inicial });
        setEditando(false);
        setCodigoOriginal("");
        setMostrarFormulario(true);
        setError("");
        setMensaje("");
    }

    async function editarServicio(servicio) {

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            const datos = await api(
                "/servicios/" +
                encodeURIComponent(servicio.codigo)
            );

            setForm({
                codigo: datos.codigo,
                nombre: datos.nombre,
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
        const nombre = form.nombre.trim();
        const precio = Number(form.precio);

        if (!/^SE[0-9]{3,}$/.test(codigo)) {

            setError(
                "El código debe tener el formato SE001."
            );

            return;
        }

        if (nombre.length < 2 || nombre.length > 255) {

            setError(
                "El nombre debe tener entre 2 y 255 caracteres."
            );

            return;
        }

        if (
            !Number.isSafeInteger(precio) ||
            precio <= 0
        ) {

            setError("Ingresa un precio válido.");

            return;
        }

        const datos = {
            codigo,
            nombre,
            precio
        };

        setCargando(true);

        try {

            if (editando) {

                await api(
                    "/servicios/" +
                    encodeURIComponent(codigoOriginal),
                    "PUT",
                    datos
                );

                setMensaje(
                    "Servicio actualizado correctamente."
                );

            } else {

                await api(
                    "/servicios",
                    "POST",
                    datos
                );

                setMensaje(
                    "Servicio registrado correctamente."
                );
            }

            cerrarFormulario();

            await cargarServicios();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function eliminar(servicio) {

        if (cargando) {
            return;
        }

        const confirmar = window.confirm(
            "¿Deseas eliminar el servicio " +
            servicio.nombre +
            " del catálogo? Las contrataciones anteriores se conservarán."
        );

        if (!confirmar) {
            return;
        }

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            await api(
                "/servicios/" +
                encodeURIComponent(servicio.codigo),
                "DELETE"
            );

            if (codigoOriginal === servicio.codigo) {

                cerrarFormulario();
            }

            setMensaje(
                "Servicio eliminado correctamente."
            );

            await cargarServicios();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    const serviciosFiltrados = servicios
        .filter(servicio => {

            const texto = busqueda.trim().toLowerCase();

            return (
                servicio.codigo.toLowerCase().includes(texto) ||
                servicio.nombre.toLowerCase().includes(texto)
            );
        })
        .sort((a, b) => {

            if (orden === "precioMenor") {

                return a.precio - b.precio;
            }

            if (orden === "precioMayor") {

                return b.precio - a.precio;
            }

            if (orden === "nombre") {

                return a.nombre.localeCompare(
                    b.nombre,
                    "es"
                );
            }

            return a.codigo.localeCompare(
                b.codigo,
                "es",
                { numeric: true }
            );
        });

    return (

        <main className="hotel-administracion">

            <section className="administracion-banner">
                <div className="container-fluid px-lg-5">

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <span className="administracion-etiqueta">PORTAL DEL PERSONAL · ADMINISTRACIÓN</span>
                    <h1>Administración de servicios</h1>

                    <p className="text-muted mb-0">
                        Gestiona los servicios adicionales
                        ofrecidos por Hotel Descanso Total.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn btn-dorado"
                    onClick={nuevoServicio}
                    disabled={cargando}
                >
                    <i className="bi bi-plus-circle me-2"></i>
                    Nuevo servicio
                </button>

            </div>

                </div>
            </section>

            <div className="container-fluid px-lg-5 administracion-contenido">

            <div className="row g-3 mb-4">

                <div className="col-md-4">

                    <div className="card administracion-indicador h-100">

                        <div className="card-body d-flex justify-content-between align-items-center">

                            <div>

                                <p className="text-muted mb-2">
                                    Servicios disponibles
                                </p>

                                <h3 className="mb-0">
                                    {cargando || error ? "—" : servicios.length}
                                </h3>

                            </div>

                            <i className="bi bi-list-check fs-2 text-primary"></i>

                        </div>

                    </div>

                </div>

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
                                ? "Editar servicio"
                                : "Registrar servicio"}

                        </h4>

                    </div>

                    <div className="card-body">

                        <form
                            onSubmit={guardar}
                            className="row g-3"
                        >

                            <div className="col-md-4">

                                <label
                                    htmlFor="servicioCodigo"
                                    className="form-label"
                                >
                                    Código de servicio
                                </label>

                                <input
                                    id="servicioCodigo"
                                    className={
                                        "form-control" +
                                        (editando
                                            ? " bg-body-secondary"
                                            : "")
                                    }
                                    placeholder="SE005"
                                    value={form.codigo}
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

                            <div className="col-md-4">

                                <label
                                    htmlFor="servicioNombre"
                                    className="form-label"
                                >
                                    Nombre del servicio
                                </label>

                                <input
                                    id="servicioNombre"
                                    className={
                                        "form-control" +
                                        (editando
                                            ? " bg-body-secondary"
                                            : "")
                                    }
                                    placeholder="Ej. Lavandería"
                                    value={form.nombre}
                                    onChange={e =>
                                        cambiar(
                                            "nombre",
                                            e.target.value
                                        )
                                    }
                                    minLength={2}
                                    maxLength={255}
                                    disabled={editando || cargando}
                                    required
                                />

                            </div>

                            <div className="col-md-4">

                                <label
                                    htmlFor="servicioPrecio"
                                    className="form-label"
                                >
                                    Precio unitario (CLP)
                                </label>

                                <div className="input-group">

                                    <span className="input-group-text">
                                        $
                                    </span>

                                    <input
                                        id="servicioPrecio"
                                        type="number"
                                        min="1"
                                        step="1"
                                        className="form-control"
                                        placeholder="15000"
                                        value={form.precio}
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

                                        El cambio de precio se aplicará
                                        a nuevas contrataciones.
                                        Los servicios previamente
                                        contratados conservarán
                                        su precio original.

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
                                            : "Registrar servicio"}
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

                    <h3>Catálogo de servicios</h3>

                    <div className="row g-3 align-items-end my-3">

                        <div className="col-md-6">

                            <label
                                htmlFor="buscarServicio"
                                className="form-label"
                            >
                                Buscar servicio
                            </label>

                            <input
                                id="buscarServicio"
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
                                htmlFor="ordenServicios"
                                className="form-label"
                            >
                                Ordenar por
                            </label>

                            <select
                                id="ordenServicios"
                                className="form-select"
                                value={orden}
                                onChange={e =>
                                    setOrden(e.target.value)
                                }
                            >

                                <option value="codigo">
                                    Código
                                </option>

                                <option value="nombre">
                                    Nombre
                                </option>

                                <option value="precioMenor">
                                    Menor precio
                                </option>

                                <option value="precioMayor">
                                    Mayor precio
                                </option>

                            </select>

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
                                    <th>Servicio</th>
                                    <th>Precio unitario</th>
                                    <th>Acciones</th>
                                </tr>

                            </thead>

                            <tbody>

                                {serviciosFiltrados.map(servicio => (

                                    <tr key={servicio.codigo}>

                                        <td>
                                            {servicio.codigo}
                                        </td>

                                        <td>
                                            {servicio.nombre}
                                        </td>

                                        <td>
                                            {moneda(servicio.precio)}
                                        </td>

                                        <td>

                                            <div className="d-flex flex-wrap gap-2">

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() =>
                                                        editarServicio(servicio)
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
                                                        eliminar(servicio)
                                                    }
                                                    disabled={cargando}
                                                >
                                                    <i className="bi bi-trash me-1"></i>
                                                    Eliminar
                                                </button>

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                {serviciosFiltrados.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan="4"
                                            className="text-center text-muted py-4"
                                        >
                                            {cargando
                                                ? "Cargando servicios..."
                                                : "No se encontraron servicios."}
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                    <p className="text-muted mb-0">

                        Mostrando {serviciosFiltrados.length}
                        {" "}de {servicios.length} servicios.

                    </p>

                </div>

            </section>

            </div>
        </main>
    );
}