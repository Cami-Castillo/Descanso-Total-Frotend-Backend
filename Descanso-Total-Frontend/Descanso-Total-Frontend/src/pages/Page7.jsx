import React, { useState, useEffect } from "react";
import EstadoReserva from "../components/EstadoReserva";
import { api, detalle } from "../services/api";

export default function Page7({ user }) {

    const params = new URLSearchParams(window.location.search);

    const [codigo, setCodigo] = useState(
        params.get("codigo") || ""
    );

    const [reserva, setReserva] = useState(null);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);
    const [confirmacion, setConfirmacion] = useState(false);

    async function buscar(valor) {

        setReserva(null);
        setError("");
        setMensaje("");
        setConfirmacion(false);

        if (!valor.trim()) {

            setError("Ingresa el código de reserva.");

            return;
        }

        setCargando(true);

        try {

            const encontrada = await detalle(valor);

            setReserva(encontrada);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        if (codigo) {

            buscar(codigo);
        }

    }, []);

    async function consultar(e) {

        e.preventDefault();

        await buscar(codigo);
    }

    async function cancelar() {

        if (!reserva || !confirmacion || cargando) {

            return;
        }

        setError("");
        setMensaje("");
        setCargando(true);

        try {

            const cancelada = await api(
                "/reservas/" +
                encodeURIComponent(reserva.codigo),
                "DELETE"
            );

            setReserva(cancelada);
            setConfirmacion(false);

            setMensaje(
                "La reserva fue cancelada correctamente."
            );

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    return (

        <main className="container py-4">

            <h1>Cancelar reserva</h1>

            <p>
                Consulta tu reserva antes de solicitar
                su cancelación.
            </p>

            <form
                onSubmit={consultar}
                className="row g-3 align-items-end"
            >

                <div className="col-md-8">

                    <label
                        htmlFor="buscarCancelar"
                        className="form-label"
                    >
                        Código de reserva
                    </label>

                    <input
                        id="buscarCancelar"
                        className="form-control"
                        value={codigo}
                        onChange={e => {

                            setCodigo(e.target.value);
                            setReserva(null);
                            setError("");
                            setMensaje("");
                            setConfirmacion(false);
                        }}
                        disabled={cargando}
                        required
                    />

                </div>

                <div className="col-md-4">

                    <button
                        type="submit"
                        className="btn btn-primary w-100"
                        disabled={cargando}
                    >
                        Buscar reserva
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

            {reserva &&
                ["Solicitada", "Confirmada"].includes(
                    reserva.estado
                ) && (

                    <section className="card shadow-sm mt-4">

                        <div className="card-body">

                            <h4>Confirmar cancelación</h4>

                            <div className="alert alert-warning">

                                Esta operación cancelará tu reserva.
                                Si existen pagos, el sistema
                                gestionará la devolución
                                correspondiente.

                            </div>

                            <div className="form-check mb-3">

                                <input
                                    id="confirmarCancelacion"
                                    type="checkbox"
                                    className="form-check-input"
                                    checked={confirmacion}
                                    onChange={e =>
                                        setConfirmacion(
                                            e.target.checked
                                        )
                                    }
                                />

                                <label
                                    htmlFor="confirmarCancelacion"
                                    className="form-check-label"
                                >
                                    Confirmo que deseo cancelar
                                    esta reserva.
                                </label>

                            </div>

                            <button
                                type="button"
                                className="btn btn-danger"
                                onClick={cancelar}
                                disabled={
                                    cargando || !confirmacion
                                }
                            >
                                {cargando
                                    ? "Procesando..."
                                    : "Confirmar cancelación"}
                            </button>

                        </div>

                    </section>
                )}

            {reserva?.estado === "Cancelada" && (

                <div className="alert alert-info mt-3">

                    Esta reserva se encuentra cancelada.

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
                        Ver detalle de reserva
                    </a>
                )}

                <a
                    href={
                        user?.rol === "CLIENTE"
                            ? "/mis-reservas"
                            : "/rf06-gestionar-reservas"
                    }
                    className="btn btn-outline-secondary"
                >
                    Volver a reservas
                </a>

            </div>

        </main>
    );
}