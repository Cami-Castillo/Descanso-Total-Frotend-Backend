import React, { useEffect, useState } from "react";
import { api } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const fechaVisible = valor =>
    valor ? valor.substring(0, 10).split("-").reverse().join("-") : "-";

function hoy() {

    return new Intl.DateTimeFormat("sv-SE", {
        timeZone: "America/Santiago"
    }).format(new Date());
}

const formularioInicial = () => ({
    categoria: "",
    descripcion: "",
    monto: "",
    fecha: hoy()
});

export default function Page19({ exportarCSV }) {

    const [costos, setCostos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [resumen, setResumen] = useState(null);

    const [form, setForm] = useState(formularioInicial);
    const [idEditando, setIdEditando] = useState(null);
    const [mostrarFormulario, setMostrarFormulario] = useState(false);

    const [busqueda, setBusqueda] = useState("");
    const [filtroCategoria, setFiltroCategoria] = useState("");

    const [desde, setDesde] = useState("");
    const [hasta, setHasta] = useState("");
    const [periodo, setPeriodo] = useState(null);

    const [pagina, setPagina] = useState(1);

    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");

    const porPagina = 10;

    async function cargarDatos(filtro = null) {

        const consulta = filtro
            ? "?" + new URLSearchParams({
                desde: filtro.desde,
                hasta: filtro.hasta
            }).toString()
            : "";

        const resultados = await Promise.all([
            api("/costos" + consulta),
            api("/costos/categorias"),
            api("/costos/resumen" + consulta)
        ]);

        setCostos(resultados[0]);
        setCategorias(resultados[1]);
        setResumen(resultados[2]);
        setPeriodo(filtro);
        setPagina(1);
    }

    async function actualizar(filtro = null) {

        setCargando(true);
        setError("");

        try {

            await cargarDatos(filtro);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        actualizar();

    }, []);

    useEffect(() => {

        setPagina(1);

    }, [busqueda, filtroCategoria]);

    function nuevoCosto() {

        setForm(formularioInicial());
        setIdEditando(null);
        setMostrarFormulario(true);
        setMensaje("");
        setError("");
    }

    function cerrarFormulario() {

        setMostrarFormulario(false);
        setIdEditando(null);
        setForm(formularioInicial());
    }

    function cambiar(campo, valor) {

        setForm(anterior => ({
            ...anterior,
            [campo]: valor
        }));

        setError("");
    }

    async function editarCosto(costo) {

        setCargando(true);
        setError("");
        setMensaje("");

        try {

            const datos = await api(
                "/costos/" + costo.id
            );

            setForm({
                categoria: datos.categoria,
                descripcion: datos.descripcion,
                monto: datos.monto,
                fecha: datos.fecha
            });

            setIdEditando(datos.id);
            setMostrarFormulario(true);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function guardar(e) {

        e.preventDefault();

        if (cargando) return;

        setMensaje("");
        setError("");

        const datos = {
            categoria: form.categoria,
            descripcion: form.descripcion.trim(),
            monto: Number(form.monto),
            fecha: form.fecha
        };

        if (!categorias.includes(datos.categoria)) {

            setError("Selecciona una categoría válida.");
            return;
        }

        if (
            datos.descripcion.length < 5 ||
            datos.descripcion.length > 500
        ) {

            setError(
                "La descripción debe tener entre 5 y 500 caracteres."
            );

            return;
        }

        if (
            !Number.isSafeInteger(datos.monto) ||
            datos.monto <= 0
        ) {

            setError("Ingresa un monto válido.");
            return;
        }

        if (!datos.fecha || datos.fecha > hoy()) {

            setError(
                "La fecha del gasto no puede ser futura."
            );

            return;
        }

        setCargando(true);

        try {

            if (idEditando !== null) {

                await api(
                    "/costos/" + idEditando,
                    "PUT",
                    datos
                );

                setMensaje(
                    "Costo actualizado correctamente."
                );

            } else {

                await api(
                    "/costos",
                    "POST",
                    datos
                );

                setMensaje(
                    "Costo registrado correctamente."
                );
            }

            cerrarFormulario();

            await cargarDatos(periodo);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function eliminarCosto(costo) {

        if (cargando) return;

        const confirmar = window.confirm(
            "¿Deseas eliminar el gasto de " +
            costo.categoria +
            " por " +
            moneda(costo.monto) +
            "? Esta acción no se puede deshacer."
        );

        if (!confirmar) return;

        setCargando(true);
        setError("");
        setMensaje("");

        try {

            await api(
                "/costos/" + costo.id,
                "DELETE"
            );

            if (idEditando === costo.id) {

                cerrarFormulario();
            }

            setMensaje(
                "Costo eliminado correctamente."
            );

            await cargarDatos(periodo);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    function aplicarPeriodo(e) {

        e.preventDefault();

        if (!desde || !hasta) {

            setError("Selecciona ambas fechas.");
            return;
        }

        if (hasta < desde) {

            setError(
                "La fecha final no puede ser anterior a la inicial."
            );

            return;
        }

        actualizar({ desde, hasta });
    }

    function limpiarPeriodo() {

        setDesde("");
        setHasta("");

        actualizar();
    }

    const filtrados = costos.filter(costo => {

        const texto = busqueda.trim().toLowerCase();

        const coincideTexto = [
            costo.categoria,
            costo.descripcion,
            costo.responsable
        ].join(" ").toLowerCase().includes(texto);

        const coincideCategoria =
            !filtroCategoria ||
            costo.categoria === filtroCategoria;

        return coincideTexto && coincideCategoria;
    });

    const totalPaginas = Math.max(
        1,
        Math.ceil(filtrados.length / porPagina)
    );

    const paginaActual = Math.min(
        pagina,
        totalPaginas
    );

    const visibles = filtrados.slice(
        (paginaActual - 1) * porPagina,
        paginaActual * porPagina
    );

    const totalFiltrado = filtrados.reduce(
        (total, costo) => total + costo.monto,
        0
    );

    const distribucion = Object.entries(
        resumen?.porCategoria || {}
    ).sort((a, b) => b[1] - a[1]);

    function descargar() {

        const filas = [
            [
                "ID",
                "Fecha",
                "Categoría",
                "Descripción",
                "Monto CLP",
                "Responsable del registro"
            ],

            ...filtrados.map(costo => [
                costo.id,
                costo.fecha,
                costo.categoria,
                costo.descripcion,
                costo.monto,
                costo.responsable
            ]),

            ["", "", "", "Total", totalFiltrado, ""]
        ];

        exportarCSV(
            periodo
                ? "Costos-" + periodo.desde + "-al-" + periodo.hasta
                : "Costos-Descanso-Total",
            filas
        );
    }

    return (

        <section className="reportes-costos">

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">

                <div>

                    <h2>Costos operacionales</h2>

                    <p className="text-muted mb-0">
                        Registro y control de gastos del hotel.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn btn-dorado d-print-none"
                    onClick={nuevoCosto}
                    disabled={cargando}
                >
                    <i className="bi bi-plus-circle me-2"></i>
                    Nuevo gasto
                </button>

            </div>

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

            <section className="card shadow-sm mb-4">

                <div className="card-body">

                    <h3 className="h5">Período del reporte</h3>

                    <form
                        className="row g-3 align-items-end"
                        onSubmit={aplicarPeriodo}
                    >

                        <div className="col-md-4">

                            <label
                                htmlFor="costoDesde"
                                className="form-label"
                            >
                                Desde
                            </label>

                            <input
                                id="costoDesde"
                                type="date"
                                className="form-control"
                                value={desde}
                                onChange={e => setDesde(e.target.value)}
                                disabled={cargando}
                                required
                            />

                        </div>

                        <div className="col-md-4">

                            <label
                                htmlFor="costoHasta"
                                className="form-label"
                            >
                                Hasta
                            </label>

                            <input
                                id="costoHasta"
                                type="date"
                                className="form-control"
                                value={hasta}
                                min={desde || undefined}
                                onChange={e => setHasta(e.target.value)}
                                disabled={cargando}
                                required
                            />

                        </div>

                        <div className="col-md-2">

                            <button
                                type="submit"
                                className="btn btn-dorado w-100"
                                disabled={cargando}
                            >
                                Consultar
                            </button>

                        </div>

                        <div className="col-md-2">

                            <button
                                type="button"
                                className="btn btn-outline-secondary w-100"
                                onClick={limpiarPeriodo}
                                disabled={cargando}
                            >
                                Ver todos
                            </button>

                        </div>

                    </form>

                    <p className="text-muted mt-3 mb-0">

                        {periodo
                            ? `Período: ${fechaVisible(periodo.desde)} al ${fechaVisible(periodo.hasta)}`
                            : "Todos los gastos registrados."}

                    </p>

                </div>

            </section>

            {resumen && (

                <div className="row g-3 mb-4">

                    {[
                        [
                            "Costos del período",
                            moneda(resumen.totalCostos),
                            "bi-cash-stack"
                        ],
                        [
                            "Gastos registrados",
                            resumen.cantidadRegistros,
                            "bi-receipt"
                        ],
                        [
                            "Categorías con gastos",
                            distribucion.filter(
                                ([, monto]) => monto > 0
                            ).length,
                            "bi-pie-chart"
                        ]
                    ].map(([titulo, valor, icono]) => (

                        <div className="col-md-4" key={titulo}>

                            <div className="card reporte-indicador h-100">

                                <div className="card-body d-flex justify-content-between align-items-center">

                                    <div>

                                        <p className="text-muted mb-2">
                                            {titulo}
                                        </p>

                                        <h3 className="mb-0">
                                            {valor}
                                        </h3>

                                    </div>

                                    <i className={
                                        "bi " + icono +
                                        " fs-2 text-primary"
                                    }></i>

                                </div>

                            </div>

                        </div>

                    ))}

                </div>

            )}

            {mostrarFormulario && (

                <section className="card shadow-sm mb-4">

                    <div className="card-body">

                        <h3 className="h5 mb-3">

                            {idEditando !== null
                                ? "Editar gasto"
                                : "Registrar gasto operacional"}

                        </h3>

                        <form
                            onSubmit={guardar}
                            className="row g-3"
                        >

                            <div className="col-md-4">

                                <label
                                    htmlFor="costoCategoria"
                                    className="form-label"
                                >
                                    Categoría
                                </label>

                                <select
                                    id="costoCategoria"
                                    className="form-select"
                                    value={form.categoria}
                                    onChange={e =>
                                        cambiar("categoria", e.target.value)
                                    }
                                    disabled={cargando}
                                    required
                                >

                                    <option value="">
                                        Selecciona una categoría
                                    </option>

                                    {categorias.map(categoria => (

                                        <option
                                            key={categoria}
                                            value={categoria}
                                        >
                                            {categoria}
                                        </option>

                                    ))}

                                </select>

                            </div>

                            <div className="col-md-4">

                                <label
                                    htmlFor="costoMonto"
                                    className="form-label"
                                >
                                    Monto (CLP)
                                </label>

                                <div className="input-group">

                                    <span className="input-group-text">
                                        $
                                    </span>

                                    <input
                                        id="costoMonto"
                                        type="number"
                                        className="form-control"
                                        min="1"
                                        step="1"
                                        value={form.monto}
                                        onChange={e =>
                                            cambiar("monto", e.target.value)
                                        }
                                        disabled={cargando}
                                        required
                                    />

                                </div>

                            </div>

                            <div className="col-md-4">

                                <label
                                    htmlFor="costoFecha"
                                    className="form-label"
                                >
                                    Fecha del gasto
                                </label>

                                <input
                                    id="costoFecha"
                                    type="date"
                                    className="form-control"
                                    max={hoy()}
                                    value={form.fecha}
                                    onChange={e =>
                                        cambiar("fecha", e.target.value)
                                    }
                                    disabled={cargando}
                                    required
                                />

                            </div>

                            <div className="col-12">

                                <label
                                    htmlFor="costoDescripcion"
                                    className="form-label"
                                >
                                    Descripción
                                </label>

                                <textarea
                                    id="costoDescripcion"
                                    className="form-control"
                                    rows={3}
                                    minLength={5}
                                    maxLength={500}
                                    placeholder="Describe el gasto realizado..."
                                    value={form.descripcion}
                                    onChange={e =>
                                        cambiar("descripcion", e.target.value)
                                    }
                                    disabled={cargando}
                                    required
                                />

                                <div className="form-text text-end">
                                    {form.descripcion.length}/500 caracteres
                                </div>

                            </div>

                            <div className="col-12 d-flex gap-2">

                                <button
                                    type="submit"
                                    className="btn btn-success"
                                    disabled={cargando}
                                >
                                    {idEditando !== null
                                        ? "Guardar cambios"
                                        : "Registrar gasto"}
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

            {resumen && (

                <section className="card shadow-sm mb-4">

                    <div className="card-body">

                        <h3 className="h5 mb-4">
                            Distribución de costos por categoría (período consultado)
                        </h3>

                        {distribucion
                            .filter(([, monto]) => monto > 0)
                            .map(([categoria, monto]) => {

                                const porcentaje =
                                    resumen.totalCostos > 0
                                        ? monto * 100 / resumen.totalCostos
                                        : 0;

                                return (

                                    <div className="mb-3" key={categoria}>

                                        <div className="d-flex justify-content-between mb-2">

                                            <span>{categoria}</span>

                                            <strong>

                                                {moneda(monto)}

                                                {" ("}

                                                {porcentaje.toFixed(1)}%

                                                {")"}

                                            </strong>

                                        </div>

                                        <div
                                            className="progress"
                                            style={{ height: "14px" }}
                                            role="progressbar"
                                            aria-label={categoria}
                                            aria-valuenow={porcentaje}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                        >

                                            <div
                                                className="progress-bar bg-primary"
                                                style={{
                                                    width: porcentaje + "%"
                                                }}
                                            ></div>

                                        </div>

                                    </div>
                                );
                            })}

                        {resumen.totalCostos === 0 && (

                            <p className="text-muted mb-0">
                                No existen gastos registrados
                                para el período consultado.
                            </p>

                        )}

                    </div>

                </section>

            )}

            <section className="card shadow-sm">

                <div className="card-body">

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">

                        <h3 className="h5 mb-0">
                            Gastos registrados
                        </h3>

                        <div className="d-flex flex-wrap gap-2 d-print-none">

                            <button
                                type="button"
                                className="btn btn-outline-primary"
                                onClick={() => actualizar(periodo)}
                                disabled={cargando}
                            >
                                Actualizar
                            </button>

                            <button
                                type="button"
                                className="btn btn-success"
                                onClick={descargar}
                                disabled={
                                    cargando ||
                                    filtrados.length === 0 ||
                                    !exportarCSV
                                }
                            >
                                <i className="bi bi-download me-2"></i>
                                Exportar CSV
                            </button>

                        </div>

                    </div>

                    <div className="row g-3 mb-4">

                        <div className="col-md-8">

                            <label
                                htmlFor="buscarCosto"
                                className="form-label"
                            >
                                Buscar gasto
                            </label>

                            <input
                                id="buscarCosto"
                                className="form-control"
                                placeholder="Descripción, categoría o responsable"
                                value={busqueda}
                                onChange={e =>
                                    setBusqueda(e.target.value)
                                }
                            />

                        </div>

                        <div className="col-md-4">

                            <label
                                htmlFor="filtrarCategoria"
                                className="form-label"
                            >
                                Categoría
                            </label>

                            <select
                                id="filtrarCategoria"
                                className="form-select"
                                value={filtroCategoria}
                                onChange={e =>
                                    setFiltroCategoria(e.target.value)
                                }
                            >

                                <option value="">
                                    Todas las categorías
                                </option>

                                {categorias.map(categoria => (

                                    <option
                                        key={categoria}
                                        value={categoria}
                                    >
                                        {categoria}
                                    </option>

                                ))}

                            </select>

                        </div>

                    </div>

                    <div className="table-responsive">

                        <table className="table table-striped align-middle">

                            <thead>

                                <tr>
                                    <th>ID</th>
                                    <th>Fecha</th>
                                    <th>Categoría</th>
                                    <th>Descripción</th>
                                    <th>Monto</th>
                                    <th>Responsable</th>
                                    <th className="d-print-none">Acciones</th>
                                </tr>

                            </thead>

                            <tbody>

                                {visibles.map(costo => (

                                    <tr key={costo.id}>

                                        <td>{costo.id}</td>

                                        <td>{fechaVisible(costo.fecha)}</td>

                                        <td>{costo.categoria}</td>

                                        <td>{costo.descripcion}</td>

                                        <td>{moneda(costo.monto)}</td>

                                        <td>{costo.responsable}</td>

                                        <td className="d-print-none">

                                            <div className="d-flex flex-wrap gap-2">

                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() =>
                                                        editarCosto(costo)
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
                                                        eliminarCosto(costo)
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

                                {visibles.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={7}
                                            className="text-center text-muted py-4"
                                        >
                                            {cargando
                                                ? "Cargando gastos..."
                                                : "No existen gastos para mostrar."}
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">

                        <div>

                            <p className="text-muted mb-1">
                                {filtrados.length} gastos encontrados.
                            </p>

                            <strong>
                                Total filtrado: {moneda(totalFiltrado)}
                            </strong>

                        </div>

                        <div className="d-flex align-items-center gap-3 d-print-none">

                            <button
                                type="button"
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
                                type="button"
                                className="btn btn-outline-primary"
                                disabled={
                                    paginaActual === totalPaginas
                                }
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

        </section>
    );
}