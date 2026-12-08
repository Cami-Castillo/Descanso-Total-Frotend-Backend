import React, { useState, useEffect } from "react";
import { api, detalle } from "../services/api";
import {
    agruparHabitaciones,
    categoriaHabitacion,
    imagenHabitacion
} from "../utils/habitaciones";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const fecha = valor =>
    valor ? valor.substring(0, 10).split("-").reverse().join("-") : "";

const hoy = () => {

    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function fechaHora(valor) {

    const d = new Date(valor);

    if (!valor || Number.isNaN(d.getTime())) {
        return "";
    }

    return d.toLocaleDateString("es-CL", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    }) + " " + d.toLocaleTimeString("es-CL", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
    });
}

export default function Page5({ user }) {

    const params = new URLSearchParams(window.location.search);

    const esCliente = user?.rol === "CLIENTE";

    const [codigo, setCodigo] = useState(
        params.get("codigo") || ""
    );

    const [reserva, setReserva] = useState(null);
    const [pagos, setPagos] = useState(null);
    const [catalogo, setCatalogo] = useState([]);

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    const [editar, setEditar] = useState(false);
    const [form, setForm] = useState({});

    function ruta(codigoReserva) {

        return "/reservas/" +
            encodeURIComponent(codigoReserva);
    }

    async function cargarReserva(valor) {

        const encontrada = await detalle(valor);

        const estadoPago = await api(
            ruta(encontrada.codigo) + "/pagos"
        );

        setReserva(encontrada);
        setPagos(estadoPago);
        setForm(encontrada);
    }

    async function buscar(valor) {

        setReserva(null);
        setPagos(null);
        setEditar(false);
        setError("");
        setMensaje("");

        if (!valor.trim()) {
            setError("Ingresa el código de reserva.");
            return;
        }

        setCargando(true);

        try {

            await cargarReserva(valor);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = "/styles/RF03-Estado de reserva-estilos.css";

        document.head.appendChild(link);

        api("/habitaciones/catalogo")
            .then(setCatalogo)
            .catch(e => setError(e.message));

        if (codigo) {
            buscar(codigo);
        }

        return () => link.remove();

    }, []);

    async function consultar(e) {

        e.preventDefault();

        if (!cargando) {
            await buscar(codigo);
        }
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

        if (cargando || !puedeEditar) {
            return;
        }

        setError("");
        setMensaje("");

        if (
            !form.entrada ||
            !form.salida ||
            form.entrada < hoy() ||
            form.salida <= form.entrada
        ) {
            setError("Ingresa fechas válidas.");
            return;
        }

        if (
            !Number.isInteger(Number(form.huespedes)) ||
            Number(form.huespedes) < 1
        ) {
            setError("Cantidad de huéspedes inválida.");
            return;
        }

        if (!form.habitacion) {
            setError("Selecciona una habitación.");
            return;
        }

        const seleccionada = catalogo.find(
            h => h.nombre === form.habitacion
        );

        if (
            seleccionada &&
            seleccionada.capacidad < Number(form.huespedes)
        ) {
            setError("La habitación no tiene capacidad suficiente.");
            return;
        }

        setCargando(true);

        try {

            const actualizada = await api(
                ruta(reserva.codigo),
                "PUT",
                {
                    entrada: form.entrada,
                    salida: form.salida,
                    huespedes: Number(form.huespedes),
                    habitacion: form.habitacion
                }
            );

            setReserva(actualizada);
            setPagos(null);
            setEditar(false);

            setMensaje("Reserva modificada correctamente.");

            await cargarReserva(actualizada.codigo);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function pagar() {

        if (!puedePagar || cargando) {
            return;
        }

        const confirmar = window.confirm(
            "¿Deseas realizar un pago simulado de " +
            moneda(pagos.saldo) + "?"
        );

        if (!confirmar) {
            return;
        }

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            await api(
                ruta(reserva.codigo) + "/pagos",
                "POST"
            );

            setPagos(null);
            setEditar(false);

            setMensaje("Pago registrado correctamente.");

            await cargarReserva(reserva.codigo);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    const puedeEditar =
        reserva &&
        pagos &&
        pagos.pagado === 0 &&
        ["Solicitada", "Confirmada"].includes(reserva.estado);

    const puedePagar =
        reserva &&
        pagos &&
        pagos.saldo > 0 &&
        ["Confirmada", "Check-in"].includes(reserva.estado);

    const puedeCancelar =
        reserva &&
        ["Solicitada", "Confirmada"].includes(reserva.estado);

    const puedeServicios =
        reserva &&
        ["Confirmada", "Check-in"].includes(reserva.estado);

    const opciones = catalogo.filter(h =>
        h.capacidad >= Number(form.huespedes) &&
        (
            h.nombre === reserva?.habitacion ||
            h.estado === "Disponible"
        )
    );

    const grupos = agruparHabitaciones(opciones);

    const grupoSeleccionado = grupos.find(grupo =>
        grupo.habitaciones.some(
            h => h.nombre === form.habitacion
        )
    );

    function seleccionarCategoria(id) {

        const grupo = grupos.find(g => g.id === id);

        if (!grupo) {

            cambiar("habitacion", "");
            return;
        }

        const habitacion = grupo.habitaciones.find(
            h => h.nombre === reserva.habitacion
        ) || grupo.habitaciones[0];

        cambiar("habitacion", habitacion.nombre);
    }

    function enlace(destino) {

        return destino + "?codigo=" +
            encodeURIComponent(reserva.codigo);
    }

    function claseEstado(estado) {

        const clases = {
            Solicitada: "detalle-solicitada",
            Confirmada: "detalle-confirmada",
            "Check-in": "detalle-checkin",
            "Check-out": "detalle-checkout",
            Cancelada: "detalle-cancelada"
        };

        return clases[estado] || "";
    }

    const categoria = reserva
        ? categoriaHabitacion(reserva.habitacion)
        : "";

    return (
        <main className="hotel-detalle">

            <section className="detalle-banner">

                <span>HOTEL DESCANSO TOTAL</span>

                <h1>Detalle de reserva</h1>

                <p>
                    Consulta y administra tu próxima estadía.
                </p>

            </section>

            <div className="container detalle-contenido">

                <section className="detalle-panel">

                    <form
                        onSubmit={consultar}
                        className="row g-3 align-items-end"
                    >

                        <div className="col-md-8">

                            <label
                                htmlFor="codigo"
                                className="form-label"
                            >
                                Código de reserva
                            </label>

                            <input
                                id="codigo"
                                className="form-control"
                                value={codigo}
                                onChange={e => {

                                    setCodigo(e.target.value);
                                    setReserva(null);
                                    setPagos(null);
                                    setEditar(false);
                                    setError("");
                                    setMensaje("");

                                }}
                                disabled={cargando}
                                placeholder="DT-XXXXXXXX"
                                required
                            />

                        </div>

                        <div className="col-md-4">

                            <button
                                type="submit"
                                className="btn btn-dorado w-100"
                                disabled={cargando}
                            >

                                <i className="bi bi-search me-2"></i>

                                {cargando
                                    ? "Procesando..."
                                    : "Consultar reserva"}

                            </button>

                        </div>

                    </form>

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

                {!reserva && !cargando && !error && (

                    <section className="detalle-panel detalle-vacio">

                        <i className="bi bi-calendar-check"></i>

                        <h2>Consulta tu reserva</h2>

                        <p>
                            Ingresa tu código para conocer los datos
                            y el estado de tu estadía.
                        </p>

                    </section>

                )}

                {reserva && (

                    <>

                        <div className="row g-4">

                            <div className="col-lg-7">

                                <section className="detalle-alojamiento">

                                    <img
                                        src={imagenHabitacion(categoria)}
                                        alt={categoria}
                                        onError={e => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = "/images/portada.webp";
                                        }}
                                    />

                                    <div className="detalle-alojamiento-body">

                                        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">

                                            <h2 className="mb-0">

                                                {esCliente
                                                    ? categoria
                                                    : reserva.habitacion}

                                            </h2>

                                            <span className={
                                                "detalle-estado " +
                                                claseEstado(reserva.estado)
                                            }>
                                                {reserva.estado}
                                            </span>

                                        </div>

                                        <div className="detalle-codigo">

                                            <span>Código de reserva</span>

                                            <strong>{reserva.codigo}</strong>

                                        </div>

                                        <hr />

                                        {[
                                            ["Titular", reserva.nombre + " " + reserva.apellido],
                                            ["Correo electrónico", reserva.email],
                                            ["Teléfono", reserva.telefono],
                                            ["Entrada", fecha(reserva.entrada)],
                                            ["Salida", fecha(reserva.salida)],
                                            ["Huéspedes", reserva.huespedes],
                                            ["Noches", reserva.noches],
                                            ["Precio por noche", moneda(reserva.precio)]
                                        ].map(([titulo, valor]) => (

                                            <div
                                                className="detalle-dato"
                                                key={titulo}
                                            >

                                                <span>{titulo}</span>

                                                <strong>{valor}</strong>

                                            </div>

                                        ))}

                                        {reserva.estado === "Solicitada" && (

                                            <div className="alert alert-info mt-3">

                                                Tu reserva está pendiente
                                                de confirmación por parte
                                                del personal del hotel.

                                            </div>

                                        )}

                                        <div className="detalle-acciones">

                                            {puedeEditar && (

                                                <button
                                                    type="button"
                                                    className="btn btn-outline-primary"
                                                    disabled={cargando}
                                                    onClick={() => {

                                                        setForm(reserva);
                                                        setEditar(!editar);

                                                    }}
                                                >

                                                    <i className="bi bi-pencil me-2"></i>

                                                    {editar
                                                        ? "Cerrar edición"
                                                        : "Modificar reserva"}

                                                </button>

                                            )}

                                            {puedeServicios && (

                                                <a
                                                    href={enlace("/rf04-servicios-adicionales")}
                                                    className="btn btn-outline-primary"
                                                >

                                                    <i className="bi bi-plus-circle me-2"></i>

                                                    Servicios adicionales

                                                </a>

                                            )}

                                            {puedeCancelar && (

                                                <a
                                                    href={enlace("/rf05-cancelar-reserva")}
                                                    className="btn btn-outline-danger"
                                                >

                                                    <i className="bi bi-x-circle me-2"></i>

                                                    Cancelar reserva

                                                </a>

                                            )}

                                        </div>

                                    </div>

                                </section>

                                {editar && puedeEditar && (

                                    <section className="detalle-panel mt-4">

                                        <h2>
                                            <i className="bi bi-pencil me-2"></i>
                                            Modificar estadía
                                        </h2>

                                        <form onSubmit={guardar}>

                                            <fieldset disabled={cargando}>

                                                <div className="row g-3">

                                                    <div className="col-md-6">

                                                        <label
                                                            htmlFor="editarEntrada"
                                                            className="form-label"
                                                        >
                                                            Entrada
                                                        </label>

                                                        <input
                                                            id="editarEntrada"
                                                            type="date"
                                                            className="form-control"
                                                            min={hoy()}
                                                            value={form.entrada || ""}
                                                            onChange={e =>
                                                                cambiar("entrada", e.target.value)
                                                            }
                                                            required
                                                        />

                                                    </div>

                                                    <div className="col-md-6">

                                                        <label
                                                            htmlFor="editarSalida"
                                                            className="form-label"
                                                        >
                                                            Salida
                                                        </label>

                                                        <input
                                                            id="editarSalida"
                                                            type="date"
                                                            className="form-control"
                                                            min={form.entrada || hoy()}
                                                            value={form.salida || ""}
                                                            onChange={e =>
                                                                cambiar("salida", e.target.value)
                                                            }
                                                            required
                                                        />

                                                    </div>

                                                    <div className="col-md-6">

                                                        <label
                                                            htmlFor="editarHuespedes"
                                                            className="form-label"
                                                        >
                                                            Huéspedes
                                                        </label>

                                                        <input
                                                            id="editarHuespedes"
                                                            type="number"
                                                            min="1"
                                                            step="1"
                                                            className="form-control"
                                                            value={form.huespedes || ""}
                                                            onChange={e =>
                                                                cambiar("huespedes", e.target.value)
                                                            }
                                                            required
                                                        />

                                                    </div>

                                                    <div className="col-md-6">

                                                        <label
                                                            htmlFor="editarHabitacion"
                                                            className="form-label"
                                                        >
                                                            {esCliente
                                                                ? "Categoría"
                                                                : "Habitación"}
                                                        </label>

                                                        {esCliente ? (

                                                            <select
                                                                id="editarHabitacion"
                                                                className="form-select"
                                                                value={grupoSeleccionado?.id || ""}
                                                                onChange={e =>
                                                                    seleccionarCategoria(e.target.value)
                                                                }
                                                                required
                                                            >

                                                                <option value="">
                                                                    Selecciona categoría
                                                                </option>

                                                                {grupos.map(grupo => (

                                                                    <option
                                                                        key={grupo.id}
                                                                        value={grupo.id}
                                                                    >
                                                                        {grupo.categoria}
                                                                        {" — "}
                                                                        {moneda(grupo.precio)}
                                                                    </option>

                                                                ))}

                                                            </select>

                                                        ) : (

                                                            <select
                                                                id="editarHabitacion"
                                                                className="form-select"
                                                                value={form.habitacion || ""}
                                                                onChange={e =>
                                                                    cambiar("habitacion", e.target.value)
                                                                }
                                                                required
                                                            >

                                                                <option value="">
                                                                    Selecciona habitación
                                                                </option>

                                                                {opciones.map(h => (

                                                                    <option
                                                                        key={h.codigo}
                                                                        value={h.nombre}
                                                                    >
                                                                        {h.nombre}
                                                                        {" — "}
                                                                        {moneda(h.precio)}
                                                                    </option>

                                                                ))}

                                                            </select>

                                                        )}

                                                        <div className="form-text">
                                                            La disponibilidad se comprobará al guardar.
                                                        </div>

                                                    </div>

                                                </div>

                                                <button
                                                    className="btn btn-dorado mt-4"
                                                    type="submit"
                                                    disabled={cargando}
                                                >
                                                    Guardar cambios
                                                </button>

                                            </fieldset>

                                        </form>

                                    </section>

                                )}

                                <section className="detalle-panel mt-4">

                                    <h2>

                                        <i className="bi bi-stars me-2"></i>

                                        Servicios contratados

                                    </h2>

                                    {!reserva.servicios?.length ? (

                                        <p className="text-muted mb-0">
                                            No tienes servicios adicionales contratados.
                                        </p>

                                    ) : (

                                        <div className="table-responsive">

                                            <table className="table align-middle mb-0">

                                                <thead>

                                                    <tr>
                                                        <th>Servicio</th>
                                                        <th>Cantidad</th>
                                                        <th>Subtotal</th>
                                                    </tr>

                                                </thead>

                                                <tbody>

                                                    {reserva.servicios.map(servicio => (

                                                        <tr key={servicio.nombre}>

                                                            <td>{servicio.nombre}</td>

                                                            <td>{servicio.cantidad}</td>

                                                            <td>
                                                                {moneda(servicio.subtotal)}
                                                            </td>

                                                        </tr>

                                                    ))}

                                                </tbody>

                                            </table>

                                        </div>

                                    )}

                                </section>

                            </div>

                            <div className="col-lg-5">

                                <aside className="detalle-panel detalle-pago">

                                    <span className="detalle-etiqueta">
                                        INFORMACIÓN FINANCIERA
                                    </span>

                                    <h2>Resumen de pago</h2>

                                    <div className="detalle-dato">

                                        <span>Alojamiento</span>

                                        <strong>
                                            {moneda(reserva.precio * reserva.noches)}
                                        </strong>

                                    </div>

                                    <div className="detalle-dato">

                                        <span>Servicios adicionales</span>

                                        <strong>
                                            {moneda(reserva.totalServicios)}
                                        </strong>

                                    </div>

                                    <hr />

                                    <div className="detalle-total">

                                        <span>Total reserva</span>

                                        <strong>
                                            {moneda(pagos?.total ?? reserva.total)}
                                        </strong>

                                    </div>

                                    {pagos && (

                                        <>

                                            <div className="detalle-dato">

                                                <span>Monto pagado neto</span>

                                                <strong className="text-success">
                                                    {moneda(pagos.pagado)}
                                                </strong>

                                            </div>

                                            <div className="detalle-saldo">

                                                <span>Saldo pendiente</span>

                                                <strong>{moneda(pagos.saldo)}</strong>

                                            </div>

                                            {puedePagar && (

                                                <>

                                                    <button
                                                        type="button"
                                                        className="btn btn-dorado w-100 mt-4"
                                                        disabled={cargando}
                                                        onClick={pagar}
                                                    >

                                                        <i className="bi bi-credit-card me-2"></i>

                                                        Pagar {moneda(pagos.saldo)}

                                                    </button>

                                                    <p className="detalle-nota">

                                                        Pago simulado.
                                                        No se realizará ningún
                                                        cobro bancario real.

                                                    </p>

                                                </>

                                            )}

                                            {reserva.estado !== "Cancelada" &&
                                                pagos.saldo === 0 && (

                                                    <div className="alert alert-success mt-3 mb-0">

                                                        <i className="bi bi-check-circle me-2"></i>

                                                        No tienes saldo pendiente.

                                                    </div>

                                                )}

                                            {reserva.estado === "Cancelada" && (

                                                <div className="alert alert-secondary mt-3 mb-0">

                                                    Esta reserva está cancelada.
                                                    Consulta el historial de movimientos.

                                                </div>

                                            )}

                                        </>

                                    )}

                                </aside>

                            </div>

                        </div>

                        {pagos && (

                            <section className="detalle-panel mt-4">

                                <h2>

                                    <i className="bi bi-clock-history me-2"></i>

                                    Historial de movimientos

                                </h2>

                                {!pagos.movimientos?.length ? (

                                    <p className="text-muted mb-0">
                                        No existen movimientos registrados.
                                    </p>

                                ) : (

                                    <div className="table-responsive">

                                        <table className="table align-middle mb-0">

                                            <thead>

                                                <tr>
                                                    <th>Número</th>
                                                    <th>Fecha y hora</th>
                                                    <th>Tipo</th>
                                                    <th>Monto</th>
                                                </tr>

                                            </thead>

                                            <tbody>

                                                {pagos.movimientos.map(pago => (

                                                    <tr key={pago.id}>

                                                        <td>{pago.id}</td>

                                                        <td>
                                                            {fechaHora(pago.fecha)}
                                                        </td>

                                                        <td>

                                                            <span className={
                                                                pago.tipo === "PAGO"
                                                                    ? "detalle-estado detalle-confirmada"
                                                                    : "detalle-estado detalle-solicitada"
                                                            }>

                                                                {pago.tipo === "PAGO"
                                                                    ? "Pago"
                                                                    : "Devolución"}

                                                            </span>

                                                        </td>

                                                        <td>{moneda(pago.monto)}</td>

                                                    </tr>

                                                ))}

                                            </tbody>

                                        </table>

                                    </div>

                                )}

                            </section>

                        )}

                    </>

                )}

                <a
                    href={esCliente
                        ? "/mis-reservas"
                        : "/rf06-gestionar-reservas"}
                    className="btn btn-outline-primary mt-4"
                >

                    <i className="bi bi-arrow-left me-2"></i>

                    Volver a reservas

                </a>

            </div>

        </main>
    );
}