import React, { useEffect, useState } from "react";
import { api, detalle } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const hoy = () => {

    const fecha = new Date();

    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
};

export default function Page11() {

    const params = new URLSearchParams(window.location.search);

    const [codigo, setCodigo] = useState(
        params.get("codigo") || ""
    );

    const [reserva, setReserva] = useState(null);
    const [pagos, setPagos] = useState(null);

    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [ocupado, setOcupado] = useState(false);

    function ruta(codigoReserva) {

        return "/reservas/" +
            encodeURIComponent(codigoReserva);
    }

    async function cargar(valor) {

        const encontrada = await detalle(valor);

        const estadoPago = await api(
            ruta(encontrada.codigo) + "/pagos"
        );

        setReserva(encontrada);
        setPagos(estadoPago);
    }

    async function buscar(valor) {

        setReserva(null);
        setPagos(null);
        setError("");
        setMensaje("");

        if (!valor.trim()) {

            setError("Ingresa el código de reserva.");

            return;
        }

        setOcupado(true);

        try {

            await cargar(valor);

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

    const tieneCheckin =
        reserva?.estado === "Check-in";

    const fechaValida =
        reserva && hoy() >= reserva.salida;

    const sinSaldo =
        pagos !== null && pagos.saldo === 0;

    const puedeRegistrar =
        tieneCheckin &&
        fechaValida &&
        sinSaldo;

    async function cobrar() {

        if (
            ocupado ||
            !tieneCheckin ||
            !pagos ||
            pagos.saldo <= 0
        ) {
            return;
        }

        if (!window.confirm(
            "¿Registrar un pago simulado de " +
            moneda(pagos.saldo) + "?"
        )) {
            return;
        }

        setOcupado(true);
        setError("");
        setMensaje("");

        try {

            await api(
                ruta(reserva.codigo) + "/pagos",
                "POST"
            );

            setPagos(null);

            setMensaje(
                "Pago registrado correctamente."
            );

            await cargar(reserva.codigo);

        } catch (e) {

            setError(e.message);

        } finally {

            setOcupado(false);
        }
    }

    async function registrarCheckout() {

        if (!puedeRegistrar || ocupado) {
            return;
        }

        if (!window.confirm(
            "¿Confirmas la salida del huésped?"
        )) {
            return;
        }

        setOcupado(true);
        setError("");
        setMensaje("");

        try {

            const actualizada = await api(
                ruta(reserva.codigo) +
                "/estado/check-out",
                "PUT"
            );

            setReserva(actualizada);

            setMensaje(
                "Check-out registrado correctamente. La habitación quedó pendiente de limpieza."
            );

        } catch (e) {

            setError(e.message);

        } finally {

            setOcupado(false);
        }
    }

    return (

        <main className="container py-4">

            <h1>Check-out y cobros</h1>

            <p className="text-muted">
                Revisa los cobros de la estadía y registra
                la salida del huésped.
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
                                htmlFor="codigoCheckout"
                                className="form-label"
                            >
                                Código de reserva
                            </label>

                            <input
                                id="codigoCheckout"
                                className="form-control"
                                value={codigo}
                                onChange={e => {

                                    setCodigo(e.target.value);
                                    setReserva(null);
                                    setPagos(null);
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

                    <div className="col-lg-5">

                        <section className="card shadow-sm h-100">

                            <div className="card-body">

                                <h3>Datos de la estadía</h3>

                                <hr />

                                <p>
                                    <strong>Reserva: </strong>
                                    {reserva.codigo}
                                </p>

                                <p>
                                    <strong>Huésped: </strong>
                                    {reserva.nombre} {reserva.apellido}
                                </p>

                                <p>
                                    <strong>Habitación: </strong>
                                    {reserva.habitacion}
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
                                    <strong>Noches: </strong>
                                    {reserva.noches}
                                </p>

                                <p>
                                    <strong>Estado: </strong>
                                    {reserva.estado}
                                </p>

                            </div>

                        </section>

                    </div>

                    <div className="col-lg-7">

                        <section className="card shadow-sm h-100">

                            <div className="card-body">

                                <h3>Resumen de cobros</h3>

                                <hr />

                                <div className="d-flex justify-content-between mb-3">

                                    <span>
                                        Alojamiento
                                    </span>

                                    <strong>
                                        {moneda(
                                            reserva.noches *
                                            reserva.precio
                                        )}
                                    </strong>

                                </div>

                                {(reserva.servicios || []).map(servicio => (

                                    <div
                                        className="d-flex justify-content-between mb-2"
                                        key={servicio.nombre}
                                    >

                                        <span>
                                            {servicio.nombre}
                                            {" × "}
                                            {servicio.cantidad}
                                        </span>

                                        <strong>
                                            {moneda(servicio.subtotal)}
                                        </strong>

                                    </div>

                                ))}

                                <hr />

                                <div className="d-flex justify-content-between mb-3">

                                    <strong>
                                        Total estadía
                                    </strong>

                                    <strong>
                                        {moneda(reserva.total)}
                                    </strong>

                                </div>

                                {pagos && (

                                    <>

                                        <div className="d-flex justify-content-between mb-3">

                                            <span>
                                                Monto pagado
                                            </span>

                                            <strong className="text-success">
                                                {moneda(pagos.pagado)}
                                            </strong>

                                        </div>

                                        <div className="border rounded p-3 mb-4">

                                            <p className="mb-1">
                                                Saldo pendiente
                                            </p>

                                            <h3 className={
                                                pagos.saldo > 0
                                                    ? "text-primary mb-0"
                                                    : "text-success mb-0"
                                            }>
                                                {moneda(pagos.saldo)}
                                            </h3>

                                        </div>

                                        {tieneCheckin && pagos.saldo > 0 && (

                                            <>

                                                <p className="text-muted">
                                                    Pago simulado.
                                                    No corresponde a un
                                                    cobro bancario real.
                                                </p>

                                                <button
                                                    type="button"
                                                    className="btn btn-primary w-100 mb-3"
                                                    onClick={cobrar}
                                                    disabled={ocupado}
                                                >
                                                    Registrar pago de
                                                    {" "}
                                                    {moneda(pagos.saldo)}
                                                </button>

                                            </>

                                        )}

                                    </>

                                )}

                                {reserva.estado === "Check-out" ? (

                                    <div className="alert alert-success">
                                        La salida del huésped ya fue registrada.
                                    </div>

                                ) : (

                                    <>

                                        <h4>Validación de salida</h4>

                                        {[
                                            ["Check-in registrado", tieneCheckin],
                                            ["Fecha de salida válida", fechaValida],
                                            ["Sin saldo pendiente", sinSaldo]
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

                                        <button
                                            type="button"
                                            className="btn btn-success w-100"
                                            onClick={registrarCheckout}
                                            disabled={
                                                ocupado || !puedeRegistrar
                                            }
                                        >
                                            Registrar check-out
                                        </button>

                                    </>

                                )}

                            </div>

                        </section>

                    </div>

                </div>

            )}

            <div className="d-flex flex-wrap gap-2 mt-4">

                {reserva && (

                    <a
                        href={
                            "/rf03-estado-de-reserva?codigo=" +
                            encodeURIComponent(reserva.codigo)
                        }
                        className="btn btn-outline-primary"
                    >
                        Ver detalle y movimientos
                    </a>

                )}

                <a
                    href="/rf06-gestionar-reservas"
                    className="btn btn-outline-secondary"
                >
                    Volver a reservas
                </a>

            </div>

        </main>
    );
}