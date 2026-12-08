import React, { useEffect, useState } from "react";
import { api, detalle } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const hoy = () => {

    const fecha = new Date();

    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
};

export default function Page9() {

    const params = new URLSearchParams(window.location.search);

    const [codigo, setCodigo] = useState(
        params.get("codigo") || ""
    );

    const [reserva, setReserva] = useState(null);
    const [pagos, setPagos] = useState(null);
    const [habitacion, setHabitacion] = useState(null);

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [ocupado, setOcupado] = useState(false);

    async function buscar(valor) {

        setReserva(null);
        setPagos(null);
        setHabitacion(null);
        setMensaje("");
        setError("");

        if (!valor.trim()) {

            setError("Ingresa el código de reserva.");

            return;
        }

        setOcupado(true);

        try {

            const encontrada = await detalle(valor);

            const [estadoPago, habitaciones] = await Promise.all([

                api(
                    "/reservas/" +
                    encodeURIComponent(encontrada.codigo) +
                    "/pagos"
                ),

                api("/habitaciones")
            ]);

            const cuarto = habitaciones.find(
                h => h.nombre === encontrada.habitacion
            );

            setReserva(encontrada);
            setPagos(estadoPago);
            setHabitacion(cuarto || null);

        } catch (e) {

            setError(e.message);

        } finally {

            setOcupado(false);
        }
    }

    useEffect(() => {

        if (codigo) {
            buscar(codigo);
        }

    }, []);

    const confirmada =
        reserva?.estado === "Confirmada";

    const pagada =
        pagos !== null && pagos.saldo === 0;

    const fechaValida =
        reserva &&
        hoy() >= reserva.entrada &&
        hoy() < reserva.salida;

    const habitacionLista =
        habitacion?.estado === "Disponible" &&
        habitacion?.limpieza === "Completada";

    const puedeRegistrar =
        confirmada &&
        pagada &&
        fechaValida &&
        habitacionLista;

    async function registrarCheckin() {

        if (!puedeRegistrar || ocupado) {
            return;
        }

        setOcupado(true);
        setError("");
        setMensaje("");

        try {

            const actualizada = await api(
                "/reservas/" +
                encodeURIComponent(reserva.codigo) +
                "/estado/check-in",
                "PUT"
            );

            setReserva(actualizada);

            setHabitacion(anterior => ({
                ...anterior,
                estado: "Ocupada"
            }));

            setMensaje(
                "Check-in registrado correctamente. La habitación ahora está ocupada."
            );

        } catch (e) {

            setError(e.message);

        } finally {

            setOcupado(false);
        }
    }

    return (

        <main className="container py-4">

            <h1>Check-in</h1>

            <p className="text-muted">
                Valida la reserva y registra el ingreso del huésped.
            </p>

            <section className="card shadow-sm mb-4">

                <div className="card-body">

                    <form
                        className="row g-3 align-items-end"
                        onSubmit={e => {

                            e.preventDefault();
                            buscar(codigo);
                        }}
                    >

                        <div className="col-md-8">

                            <label
                                htmlFor="codigoCheckin"
                                className="form-label"
                            >
                                Código de reserva
                            </label>

                            <input
                                id="codigoCheckin"
                                className="form-control"
                                value={codigo}
                                onChange={e => {

                                    setCodigo(e.target.value);
                                    setReserva(null);
                                    setPagos(null);
                                    setHabitacion(null);
                                    setError("");
                                    setMensaje("");
                                }}
                                disabled={ocupado}
                                required
                            />

                        </div>

                        <div className="col-md-4">

                            <button
                                type="submit"
                                className="btn btn-primary w-100"
                                disabled={ocupado}
                            >
                                Buscar reserva
                            </button>

                        </div>

                    </form>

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

            {reserva && (

                <div className="row g-4">

                    <div className="col-lg-6">

                        <section className="card shadow-sm h-100">

                            <div className="card-body">

                                <h3>Datos de la reserva</h3>

                                <hr />

                                <p>
                                    <strong>Código: </strong>
                                    {reserva.codigo}
                                </p>

                                <p>
                                    <strong>Huésped: </strong>
                                    {reserva.nombre} {reserva.apellido}
                                </p>

                                <p>
                                    <strong>RUT: </strong>
                                    {reserva.rut}
                                </p>

                                <p>
                                    <strong>Habitación: </strong>
                                    {reserva.habitacion}
                                </p>

                                <p>
                                    <strong>Número de habitación: </strong>
                                    {habitacion?.codigo || "No disponible"}
                                </p>

                                <p>
                                    <strong>Entrada: </strong>
                                    {reserva.entrada}
                                </p>

                                <p>
                                    <strong>Salida: </strong>
                                    {reserva.salida}
                                </p>

                                <p>
                                    <strong>Huéspedes: </strong>
                                    {reserva.huespedes}
                                </p>

                                <p>
                                    <strong>Estado: </strong>
                                    {reserva.estado}
                                </p>

                            </div>

                        </section>

                    </div>

                    <div className="col-lg-6">

                        <section className="card shadow-sm h-100">

                            <div className="card-body">

                                <h3>Validación de ingreso</h3>

                                <hr />

                                {reserva.estado !== "Check-in" ? (

                                    <>

                                        {[
                                            ["Reserva confirmada", confirmada],
                                            ["Pago completo", pagada],
                                            ["Fecha de ingreso válida", fechaValida],
                                            ["Habitación lista", habitacionLista]
                                        ].map(([titulo, valido]) => (

                                            <p key={titulo}>

                                                <i className={
                                                    valido
                                                        ? "bi bi-check-circle-fill text-success me-2"
                                                        : "bi bi-x-circle-fill text-danger me-2"
                                                }></i>

                                                {titulo}

                                            </p>

                                        ))}

                                        <hr />

                                        <p>
                                            Total: {moneda(pagos?.total)}
                                        </p>

                                        <p>
                                            Monto pagado: {moneda(pagos?.pagado)}
                                        </p>

                                        <h4>
                                            Saldo pendiente: {moneda(pagos?.saldo)}
                                        </h4>

                                        {pagos?.saldo > 0 && (

                                            <a
                                                href={
                                                    "/rf03-estado-de-reserva?codigo=" +
                                                    encodeURIComponent(reserva.codigo)
                                                }
                                                className="btn btn-outline-primary mt-2"
                                            >
                                                Ver detalle y pagos
                                            </a>

                                        )}

                                        <button
                                            type="button"
                                            className="btn btn-success w-100 mt-3"
                                            onClick={registrarCheckin}
                                            disabled={
                                                ocupado || !puedeRegistrar
                                            }
                                        >
                                            Registrar check-in
                                        </button>

                                    </>

                                ) : (

                                    <div className="alert alert-success">
                                        El huésped ya tiene registrado
                                        su check-in.
                                    </div>

                                )}

                            </div>

                        </section>

                    </div>

                </div>

            )}

            <a
                href="/rf06-gestionar-reservas"
                className="btn btn-outline-secondary mt-4"
            >
                Volver a reservas
            </a>

        </main>
    );
}