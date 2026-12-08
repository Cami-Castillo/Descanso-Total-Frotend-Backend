import React, { useState, useEffect } from "react";
import { personal } from "../services/api";

const roles = {
    ADMIN: "Administrador",
    RECEPCION: "Recepcionista",
    LIMPIEZA: "Personal de limpieza",
    CLIENTE: "Cliente"
};

const inicial = {
    nombre: "",
    email: "",
    password: "",
    rol: "RECEPCION"
};

export default function Page16() {

    const [usuarios, setUsuarios] = useState([]);
    const [form, setForm] = useState({ ...inicial });

    const [busqueda, setBusqueda] = useState("");
    const [filtroRol, setFiltroRol] = useState("");

    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [editando, setEditando] = useState(false);
    const [emailOriginal, setEmailOriginal] = useState("");

    const [mostrarPassword, setMostrarPassword] = useState(false);
    const [cargando, setCargando] = useState(false);

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    async function cargarUsuarios() {

        setUsuarios(await personal());
    }

    async function actualizarListado() {

        setCargando(true);
        setError("");

        try {

            await cargarUsuarios();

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

    function nuevoUsuario() {

        setForm({ ...inicial });
        setEditando(false);
        setEmailOriginal("");
        setMostrarPassword(false);
        setError("");
        setMensaje("");
        setMostrarFormulario(true);
    }

    async function editarUsuario(usuario) {

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            const datos = await personal(
                "/" + encodeURIComponent(usuario.email)
            );

            setForm({
                nombre: datos.nombre,
                email: datos.email,
                rol: datos.rol,
                password: ""
            });

            setEmailOriginal(datos.email);
            setEditando(true);
            setMostrarPassword(false);
            setMostrarFormulario(true);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    function cerrarFormulario() {

        setMostrarFormulario(false);
        setEditando(false);
        setEmailOriginal("");
        setMostrarPassword(false);
        setForm({ ...inicial });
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

        const nombre = form.nombre.trim();
        const email = form.email.trim().toLowerCase();

        if (!nombre || nombre.length > 255) {

            setError("Ingresa un nombre válido.");

            return;
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 254
        ) {

            setError("Ingresa un correo electrónico válido.");

            return;
        }

        if (!editando || form.password !== "") {

            if (
                form.password.length < 8 ||
                new TextEncoder().encode(form.password).length > 72
            ) {

                setError(
                    "La contraseña debe tener al menos 8 caracteres y no superar los 72 bytes."
                );

                return;
            }
        }

        if (!Object.keys(roles).includes(form.rol)) {

            setError("Selecciona un rol válido.");

            return;
        }

        const datos = {
            nombre,
            email,
            password: form.password,
            rol: form.rol
        };

        setCargando(true);

        try {

            if (editando) {

                await personal(
                    "/" + encodeURIComponent(emailOriginal),
                    "PUT",
                    datos
                );

                setMensaje(
                    "Usuario actualizado correctamente."
                );

            } else {

                await personal(
                    "",
                    "POST",
                    datos
                );

                setMensaje(
                    "Usuario creado correctamente."
                );
            }

            cerrarFormulario();

            await cargarUsuarios();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function eliminar(usuario) {

        if (
            cargando ||
            !["RECEPCION", "LIMPIEZA"].includes(usuario.rol)
        ) {

            return;
        }

        const confirmar = window.confirm(
            "¿Deseas eliminar al usuario " +
            usuario.nombre + "?"
        );

        if (!confirmar) {
            return;
        }

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            await personal(
                "/" + encodeURIComponent(usuario.email),
                "DELETE"
            );

            if (emailOriginal === usuario.email) {

                cerrarFormulario();
            }

            setMensaje(
                "Usuario eliminado correctamente."
            );

            await cargarUsuarios();

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    const usuariosFiltrados = usuarios.filter(usuario => {

        const texto = busqueda.trim().toLowerCase();

        const coincideTexto =
            usuario.nombre.toLowerCase().includes(texto) ||
            usuario.email.toLowerCase().includes(texto);

        const coincideRol =
            !filtroRol || usuario.rol === filtroRol;

        return coincideTexto && coincideRol;
    });

    return (

        <main className="hotel-administracion">

            <section className="administracion-banner">
                <div className="container-fluid px-lg-5">

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <span className="administracion-etiqueta">PORTAL DEL PERSONAL · ADMINISTRACIÓN</span>
                    <h1>Administración de usuarios</h1>

                    <p className="text-muted mb-0">
                        Gestiona las cuentas de acceso
                        a Hotel Descanso Total.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn btn-dorado"
                    onClick={nuevoUsuario}
                    disabled={cargando}
                >
                    <i className="bi bi-person-plus me-2"></i>
                    Nuevo usuario
                </button>

            </div>

                </div>
            </section>

            <div className="container-fluid px-lg-5 administracion-contenido">

            <div className="row g-3 mb-4">

                {[
                    ["Total usuarios", usuarios.length],
                    [
                        "Administradores",
                        usuarios.filter(u => u.rol === "ADMIN").length
                    ],
                    [
                        "Recepcionistas",
                        usuarios.filter(u => u.rol === "RECEPCION").length
                    ],
                    [
                        "Personal de limpieza",
                        usuarios.filter(u => u.rol === "LIMPIEZA").length
                    ],
                    [
                        "Clientes",
                        usuarios.filter(u => u.rol === "CLIENTE").length
                    ]
                ].map(([titulo, cantidad]) => (

                    <div
                        className="col-6 col-md"
                        key={titulo}
                    >

                        <div className="card administracion-indicador h-100">

                            <div className="card-body">

                                <p className="text-muted mb-2">
                                    {titulo}
                                </p>

                                <h3 className="mb-0">
                                    {cargando || error ? "—" : cantidad}
                                </h3>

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
                                ? "Editar usuario"
                                : "Registrar usuario"}
                        </h4>

                    </div>

                    <div className="card-body">

                        <form
                            onSubmit={guardar}
                            className="row g-3"
                        >

                            <div className="col-md-6">

                                <label
                                    htmlFor="usuarioNombre"
                                    className="form-label"
                                >
                                    Nombre completo
                                </label>

                                <input
                                    id="usuarioNombre"
                                    className="form-control"
                                    value={form.nombre}
                                    onChange={e =>
                                        cambiar(
                                            "nombre",
                                            e.target.value
                                        )
                                    }
                                    autoComplete="name"
                                    maxLength={255}
                                    required
                                    disabled={cargando}
                                />

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="usuarioEmail"
                                    className="form-label"
                                >
                                    Correo electrónico
                                </label>

                                <input
                                    id="usuarioEmail"
                                    type="email"
                                    className={
                                        "form-control" +
                                        (editando
                                            ? " bg-body-secondary"
                                            : "")
                                    }
                                    value={form.email}
                                    onChange={e =>
                                        cambiar(
                                            "email",
                                            e.target.value
                                        )
                                    }
                                    autoComplete="email"
                                    maxLength={254}
                                    disabled={editando || cargando}
                                    required
                                />

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="usuarioRol"
                                    className="form-label"
                                >
                                    Rol
                                </label>

                                <select
                                    id="usuarioRol"
                                    className={
                                        "form-select" +
                                        (editando
                                            ? " bg-body-secondary"
                                            : "")
                                    }
                                    value={form.rol}
                                    onChange={e =>
                                        cambiar(
                                            "rol",
                                            e.target.value
                                        )
                                    }
                                    disabled={editando || cargando}
                                    required
                                >

                                    {Object.entries(roles).map(
                                        ([valor, nombre]) => (

                                            <option
                                                key={valor}
                                                value={valor}
                                            >
                                                {nombre}
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>

                            <div className="col-md-6">

                                <label
                                    htmlFor="usuarioPassword"
                                    className="form-label"
                                >
                                    {editando
                                        ? "Nueva contraseña (opcional)"
                                        : "Contraseña"}
                                </label>

                                <div className="input-group">

                                    <input
                                        id="usuarioPassword"
                                        type={
                                            mostrarPassword
                                                ? "text"
                                                : "password"
                                        }
                                        className="form-control"
                                        value={form.password}
                                        onChange={e =>
                                            cambiar(
                                                "password",
                                                e.target.value
                                            )
                                        }
                                        autoComplete="new-password"
                                        minLength={8}
                                        required={!editando}
                                        disabled={cargando}
                                    />

                                    <button
                                        type="button"
                                        className="btn btn-outline-secondary"
                                        aria-label={
                                            mostrarPassword
                                                ? "Ocultar contraseña"
                                                : "Mostrar contraseña"
                                        }
                                        onClick={() =>
                                            setMostrarPassword(
                                                !mostrarPassword
                                            )
                                        }
                                    >

                                        <i className={
                                            mostrarPassword
                                                ? "bi bi-eye-slash"
                                                : "bi bi-eye"
                                        }></i>

                                    </button>

                                </div>

                                <div className="form-text">

                                    {editando
                                        ? "Deja este campo vacío para conservar la contraseña."
                                        : "Mínimo 8 caracteres."}

                                </div>

                            </div>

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
                                            : "Crear usuario"}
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

                    <h3>Usuarios registrados</h3>

                    <div className="row g-3 align-items-end my-3">

                        <div className="col-md-6">

                            <label
                                htmlFor="buscarUsuario"
                                className="form-label"
                            >
                                Buscar usuario
                            </label>

                            <input
                                id="buscarUsuario"
                                className="form-control"
                                placeholder="Nombre o correo electrónico"
                                value={busqueda}
                                onChange={e =>
                                    setBusqueda(e.target.value)
                                }
                            />

                        </div>

                        <div className="col-md-4">

                            <label
                                htmlFor="filtroRol"
                                className="form-label"
                            >
                                Filtrar por rol
                            </label>

                            <select
                                id="filtroRol"
                                className="form-select"
                                value={filtroRol}
                                onChange={e =>
                                    setFiltroRol(e.target.value)
                                }
                            >

                                <option value="">
                                    Todos los roles
                                </option>

                                {Object.entries(roles).map(
                                    ([valor, nombre]) => (

                                        <option
                                            key={valor}
                                            value={valor}
                                        >
                                            {nombre}
                                        </option>

                                    )
                                )}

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
                                    <th>Nombre</th>
                                    <th>Correo electrónico</th>
                                    <th>Rol</th>
                                    <th>Acciones</th>
                                </tr>

                            </thead>

                            <tbody>

                                {usuariosFiltrados.map(usuario => (

                                    <tr key={usuario.email}>

                                        <td>
                                            {usuario.nombre}
                                        </td>

                                        <td>
                                            {usuario.email}
                                        </td>

                                        <td>
                                            <span className={"administracion-rol rol-" + usuario.rol.toLowerCase()}>
                                                {roles[usuario.rol] || usuario.rol}
                                            </span>
                                        </td>

                                        <td>

                                            <div className="d-flex flex-wrap gap-2">

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() =>
                                                        editarUsuario(usuario)
                                                    }
                                                    disabled={cargando}
                                                >
                                                    <i className="bi bi-pencil me-1"></i>
                                                    Editar
                                                </button>

                                                {["RECEPCION", "LIMPIEZA"].includes(
                                                    usuario.rol
                                                ) && (

                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() =>
                                                            eliminar(usuario)
                                                        }
                                                        disabled={cargando}
                                                    >
                                                        <i className="bi bi-trash me-1"></i>
                                                        Eliminar
                                                    </button>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                {usuariosFiltrados.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan="4"
                                            className="text-center text-muted py-4"
                                        >
                                            {cargando
                                                ? "Cargando usuarios..."
                                                : "No se encontraron usuarios."}
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                    <p className="text-muted mb-0">

                        Mostrando {usuariosFiltrados.length}
                        {" "}de {usuarios.length} usuarios.

                    </p>

                </div>

            </section>

            </div>
        </main>
    );
}