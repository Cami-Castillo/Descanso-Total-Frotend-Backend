import React, { useEffect, useState } from "react";
import { api, detalle } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

const formatoFecha = valor =>
    valor ? valor.substring(0, 10).split("-").reverse().join("-") : "-";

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

            await cargar(valor.trim());

        } catch (e) {

            setError(e.message);

        } finally {

            setOcupado(false);
        }
    }

    useEffect(() => {

        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/styles/RF09-Check-out y cobro-estilos.css";
        document.head.appendChild(link);

        if (codigo) {
            buscar(codigo);
        }

        return () => link.remove();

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

    const validaciones = [
        ["Check-in registrado", tieneCheckin, "El huésped debe haber registrado su ingreso."],
        ["Fecha de salida válida", fechaValida, "La fecha actual debe ser igual o posterior a la salida programada."],
        ["Sin saldo pendiente", sinSaldo, "Todos los cobros deben estar pagados."]
    ];

    return (
        <main className="hotel-checkout">
            <section className="checkout-banner">
                <div className="container-fluid px-lg-5">
                    <span>PORTAL DEL PERSONAL · RECEPCIÓN</span>
                    <h1>Check-out y cobros</h1>
                    <p>Revisa los cobros de la estadía y registra la salida del huésped.</p>
                </div>
            </section>

            <div className="container-fluid px-lg-5 checkout-contenido">
                <section className="checkout-panel mb-4">
                    <form className="row g-3 align-items-end" onSubmit={e => {
                        e.preventDefault();
                        if (!ocupado) buscar(codigo);
                    }}>
                        <div className="col-md-8">
                            <label htmlFor="codigoCheckout" className="form-label">Código de reserva</label>
                            <div className="input-group">
                                <span className="input-group-text"><i className="bi bi-search"></i></span>
                                <input id="codigoCheckout" className="form-control" value={codigo}
                                    placeholder="DT-XXXXXXXX" disabled={ocupado} required
                                    onChange={e => {
                                        setCodigo(e.target.value);
                                        setReserva(null);
                                        setPagos(null);
                                        setError("");
                                        setMensaje("");
                                    }} />
                            </div>
                        </div>
                        <div className="col-md-4">
                            <button type="submit" className="btn btn-dorado w-100" disabled={ocupado}>
                                <i className="bi bi-search me-2"></i>
                                {ocupado ? "Procesando..." : "Buscar reserva"}
                            </button>
                        </div>
                    </form>
                </section>

                {error && <div className="alert alert-danger" role="alert">{error}</div>}
                {mensaje && <div className="alert alert-success" role="status">{mensaje}</div>}

                {!reserva && !ocupado && !error && (
                    <section className="checkout-panel checkout-vacio">
                        <i className="bi bi-box-arrow-right"></i>
                        <h2>Registrar salida</h2>
                        <p>Consulta una reserva para revisar sus cobros y requisitos de salida.</p>
                    </section>
                )}

                {reserva && (
                    <div className="row g-4">
                        <div className="col-lg-5">
                            <section className="checkout-panel mb-4">
                                <h2><i className="bi bi-person me-2"></i>Datos de la estadía</h2>
                                <div className="checkout-codigo">
                                    <span>Código de reserva</span>
                                    <strong>{reserva.codigo}</strong>
                                </div>
                                {[
                                    ["Huésped", reserva.nombre + " " + reserva.apellido],
                                    ["Habitación", reserva.habitacion],
                                    ["Entrada", formatoFecha(reserva.entrada)],
                                    ["Salida", formatoFecha(reserva.salida)],
                                    ["Noches", reserva.noches],
                                    ["Estado", reserva.estado]
                                ].map(([titulo, valor]) => (
                                    <div className="checkout-dato" key={titulo}>
                                        <span>{titulo}</span><strong>{valor}</strong>
                                    </div>
                                ))}
                            </section>
                            <section className="checkout-panel">
                                <h2><i className="bi bi-clipboard-check me-2"></i>Validación de salida</h2>
                                {reserva.estado === "Check-out" ? (
                                    <div className="checkout-exito" role="status">
                                        <i className="bi bi-check-circle-fill"></i>
                                        <h3>Check-out registrado</h3>
                                        <p>La salida del huésped ya fue registrada.</p>
                                        <a href="/rf08-gestionar-limpieza" className="btn btn-outline-primary">Ir a gestión de limpieza</a>
                                    </div>
                                ) : (
                                    <>
                                        {validaciones.map(([titulo, valido, descripcion]) => (
                                            <div key={titulo} className={"checkout-requisito " + (valido ? "checkout-valido" : "checkout-invalido")}>
                                                <i className={valido ? "bi bi-check-circle-fill" : "bi bi-x-circle-fill"}></i>
                                                <div><strong>{titulo}</strong><small>{valido ? "Requisito cumplido." : descripcion}</small></div>
                                            </div>
                                        ))}
                                        <button type="button" className="btn btn-dorado w-100 mt-3" onClick={registrarCheckout} disabled={ocupado || !puedeRegistrar}>
                                            <i className="bi bi-box-arrow-right me-2"></i>Registrar check-out
                                        </button>
                                    </>
                                )}
                            </section>
                        </div>
                        <div className="col-lg-7">
                            <section className="checkout-panel checkout-finanzas">
                                <span className="checkout-etiqueta">INFORMACIÓN FINANCIERA</span>
                                <h2>Resumen de cobros</h2>
                                <div className="checkout-dato">
                                    <span>Alojamiento ({reserva.noches} noches)</span>
                                    <strong>{moneda(reserva.noches * reserva.precio)}</strong>
                                </div>
                                <h3 className="mt-4">Servicios adicionales</h3>
                                {!(reserva.servicios || []).length && <p className="text-muted">No existen servicios contratados.</p>}
                                {(reserva.servicios || []).map(servicio => (
                                    <div className="checkout-dato" key={servicio.nombre}>
                                        <span>{servicio.nombre} × {servicio.cantidad}</span>
                                        <strong>{moneda(servicio.subtotal)}</strong>
                                    </div>
                                ))}
                                <div className="checkout-total">
                                    <span>Total estadía</span><strong>{moneda(reserva.total)}</strong>
                                </div>
                                {pagos ? (
                                    <>
                                        <div className="checkout-dato">
                                            <span>Monto pagado neto</span><strong className="text-success">{moneda(pagos.pagado)}</strong>
                                        </div>
                                        <div className="checkout-saldo">
                                            <span>Saldo pendiente</span>
                                            <strong className={sinSaldo ? "text-success" : "text-primary"}>{moneda(pagos.saldo)}</strong>
                                        </div>
                                        {tieneCheckin && pagos.saldo > 0 && (
                                            <>
                                                <p className="checkout-nota">Pago simulado. No corresponde a un cobro bancario real.</p>
                                                <button type="button" className="btn btn-dorado w-100" disabled={ocupado} onClick={cobrar}>
                                                    <i className="bi bi-credit-card me-2"></i>Registrar pago de {moneda(pagos.saldo)}
                                                </button>
                                            </>
                                        )}
                                    </>
                                ) : <p className="text-muted mt-3">Estado de pago no disponible. Vuelve a consultar la reserva.</p>}
                            </section>
                        </div>
                    </div>
                )}
                <div className="d-flex flex-wrap gap-2 mt-4">
                    {reserva && <a href={"/rf03-estado-de-reserva?codigo=" + encodeURIComponent(reserva.codigo)} className="btn btn-outline-primary">Ver detalle y movimientos</a>}
                    <a href="/rf06-gestionar-reservas" className="btn btn-outline-primary"><i className="bi bi-arrow-left me-2"></i>Volver a reservas</a>
                </div>
            </div>
        </main>
    );
}
