import React, { useState, useEffect } from "react";
import EstadoReserva from "../components/EstadoReserva";
import { api, detalle } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const hoy = () => {

    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function Page5({ user }) {

    const params = new URLSearchParams(window.location.search);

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

        api("/habitaciones/catalogo")
            .then(setCatalogo)
            .catch(e => setError(e.message));

        if (codigo) {

            buscar(codigo);
        }

    }, []);

    async function consultar(e) {

        e.preventDefault();

        await buscar(codigo);
    }

    async function guardar(e) {

        e.preventDefault();

        if (cargando) {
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

            setMensaje(
                "Reserva modificada correctamente."
            );

            await cargarReserva(actualizada.codigo);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    async function pagar() {

        if (!reserva || !pagos || cargando) {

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
        ["Solicitada", "Confirmada"].includes(
            reserva.estado
        );

    const puedePagar =
        reserva &&
        pagos &&
        pagos.saldo > 0 &&
        ["Solicitada", "Confirmada", "Check-in"].includes(
            reserva.estado
        );

    const puedeCancelar =
        reserva &&
        ["Solicitada", "Confirmada"].includes(
            reserva.estado
        );

    const puedeServicios =
        reserva &&
        ["Confirmada", "Check-in"].includes(
            reserva.estado
        );

    function enlace(destino) {

        return destino + "?codigo=" +
            encodeURIComponent(reserva.codigo);
    }

    return (

        <main className="container py-4">

            <h1>Detalle de reserva</h1>

            <p>
                Consulta los datos, servicios y pagos
                de tu reserva.
            </p>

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
                        className="btn btn-primary w-100"
                        disabled={cargando}
                    >
                        {cargando
                            ? "Procesando..."
                            : "Consultar reserva"}
                    </button>

                </div>

            </form>

            {error && (

                <div
                    className="alert alert-danger mt-3"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {mensaje && (

                <div
                    className="alert alert-success mt-3"
                    role="status"
                >
                    {mensaje}
                </div>
            )}

            <EstadoReserva reserva={reserva} />

            {reserva && (

                <>

                    <div className="d-flex flex-wrap gap-2 mt-3">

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
                                {editar
                                    ? "Cerrar edición"
                                    : "Modificar reserva"}
                            </button>
                        )}

                        {puedeServicios && (

                            <a
                                href={enlace(
                                    "/rf04-servicios-adicionales"
                                )}
                                className="btn btn-outline-primary"
                            >
                                Servicios adicionales
                            </a>
                        )}

                        {puedeCancelar && (

                            <a
                                href={enlace(
                                    "/rf05-cancelar-reserva"
                                )}
                                className="btn btn-outline-danger"
                            >
                                Cancelar reserva
                            </a>
                        )}

                    </div>

                    {editar && puedeEditar && (

                        <section className="card shadow-sm mt-4">

                            <div className="card-body">

                                <h3>Modificar estadía</h3>

                                <form
                                    onSubmit={guardar}
                                    className="row g-3"
                                >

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
                                                setForm({
                                                    ...form,
                                                    entrada: e.target.value
                                                })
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
                                                setForm({
                                                    ...form,
                                                    salida: e.target.value
                                                })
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
                                            value={form.huespedes}
                                            onChange={e =>
                                                setForm({
                                                    ...form,
                                                    huespedes: e.target.value
                                                })
                                            }
                                            required
                                        />

                                    </div>

                                    <div className="col-md-6">

                                        <label
                                            htmlFor="editarHabitacion"
                                            className="form-label"
                                        >
                                            Habitación
                                        </label>

                                        <select
                                            id="editarHabitacion"
                                            className="form-select"
                                            value={form.habitacion || ""}
                                            onChange={e =>
                                                setForm({
                                                    ...form,
                                                    habitacion: e.target.value
                                                })
                                            }
                                            required
                                        >

                                            <option value="">
                                                Selecciona habitación
                                            </option>

                                            {catalogo
                                                .filter(h =>
                                                    h.nombre === reserva.habitacion ||
                                                    (
                                                        h.estado === "Disponible" &&
                                                        h.capacidad >= Number(form.huespedes)
                                                    )
                                                )
                                                .map(h => (

                                                    <option
                                                        key={h.codigo}
                                                        value={h.nombre}
                                                    >
                                                        {h.nombre}
                                                        {" — "}
                                                        {moneda(h.precio)}
                                                        /noche
                                                    </option>

                                                ))}

                                        </select>

                                        <div className="form-text">
                                            El sistema comprobará la
                                            disponibilidad al guardar.
                                        </div>

                                    </div>

                                    <div className="col-12">

                                        <button
                                            className="btn btn-success"
                                            type="submit"
                                            disabled={cargando}
                                        >
                                            Guardar cambios
                                        </button>

                                    </div>

                                </form>

                            </div>

                        </section>
                    )}

                    {pagos && (

                        <section className="card shadow-sm mt-4">

                            <div className="card-body">

                                <h3 className="mb-4">
                                    Estado de pago
                                </h3>

                                <div className="row g-3">

                                    {[
                                        ["Total reserva", pagos.total, "text-dark"],
                                        ["Monto pagado", pagos.pagado, "text-success"],
                                        ["Saldo pendiente", pagos.saldo, "text-primary"]
                                    ].map(([titulo, monto, color]) => (

                                        <div
                                            className="col-md-4"
                                            key={titulo}
                                        >

                                            <div className="border rounded p-3">

                                                <p className="text-muted">
                                                    {titulo}
                                                </p>

                                                <h4 className={color}>
                                                    {moneda(monto)}
                                                </h4>

                                            </div>

                                        </div>

                                    ))}

                                </div>

                                {puedePagar && (

                                    <div className="mt-4">

                                        <div className="alert alert-info">

                                            Pago de demostración.
                                            No se realizará ningún
                                            cobro bancario real.

                                        </div>

                                        <button
                                            type="button"
                                            className="btn btn-success"
                                            disabled={cargando}
                                            onClick={pagar}
                                        >
                                            <i className="bi bi-credit-card me-2"></i>

                                            Pagar {moneda(pagos.saldo)}

                                        </button>

                                    </div>
                                )}

                                {reserva.estado !== "Cancelada" &&
                                    pagos.saldo === 0 && (

                                        <div className="alert alert-success mt-3">
                                            No tienes saldo pendiente.
                                        </div>
                                    )}

                                <h4 className="mt-4">
                                    Historial de movimientos
                                </h4>

                                {pagos.movimientos.length === 0 ? (

                                    <p className="text-muted">
                                        No existen movimientos registrados.
                                    </p>

                                ) : (

                                    <div className="table-responsive">

                                        <table className="table table-striped align-middle">

                                            <thead>

                                                <tr>
                                                    <th>Número</th>
                                                    <th>Fecha</th>
                                                    <th>Tipo</th>
                                                    <th>Monto</th>
                                                </tr>

                                            </thead>

                                            <tbody>

                                                {pagos.movimientos.map(pago => (

                                                    <tr key={pago.id}>

                                                        <td>{pago.id}</td>

                                                        <td>
                                                            {new Date(
                                                                pago.fecha
                                                            ).toLocaleString("es-CL")}
                                                        </td>

                                                        <td>

                                                            <span className={
                                                                "badge " +
                                                                (
                                                                    pago.tipo === "PAGO"
                                                                        ? "bg-success"
                                                                        : "bg-warning text-dark"
                                                                )
                                                            }>
                                                                {pago.tipo === "PAGO"
                                                                    ? "Pago"
                                                                    : "Devolución"}
                                                            </span>

                                                        </td>

                                                        <td>
                                                            {moneda(pago.monto)}
                                                        </td>

                                                    </tr>

                                                ))}

                                            </tbody>

                                        </table>

                                    </div>
                                )}

                            </div>

                        </section>
                    )}

                </>
            )}

            <a
                href={
                    user?.rol === "CLIENTE"
                        ? "/mis-reservas"
                        : "/rf06-gestionar-reservas"
                }
                className="btn btn-outline-secondary mt-4"
            >
                Volver a reservas
            </a>

        </main>
    );
}