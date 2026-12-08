import React, { useEffect, useState } from "react";
import { api, detalle } from "../services/api";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

export default function Page6({ user }) {

    const params = new URLSearchParams(window.location.search);

    const [codigo, setCodigo] = useState(
        params.get("codigo") || ""
    );

    const [reserva, setReserva] = useState(null);
    const [catalogo, setCatalogo] = useState([]);
    const [cantidades, setCantidades] = useState({});

    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [cargando, setCargando] = useState(false);

    function cargarCantidades(datos) {

        const guardadas = {};

        (datos.servicios || []).forEach(servicio => {

            guardadas[servicio.nombre] = servicio.cantidad;
        });

        setCantidades(guardadas);
    }

    async function buscar(valor) {

        setReserva(null);
        setCantidades({});
        setError("");
        setMensaje("");

        if (!valor.trim()) {

            setError("Ingresa el código de reserva.");

            return;
        }

        setCargando(true);

        try {

            const [encontrada, servicios] = await Promise.all([

                detalle(valor),

                api("/servicios")
            ]);

            if (
                !["Confirmada", "Check-in"].includes(
                    encontrada.estado
                )
            ) {

                setError(
                    "Solo puedes contratar servicios para reservas confirmadas o con check-in."
                );

                return;
            }

            setCatalogo(servicios);
            setReserva(encontrada);
            cargarCantidades(encontrada);

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    useEffect(() => {

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = "/styles/RF04-Servicios adicionales-estilos.css";

        document.head.appendChild(link);

        if (codigo) {

            buscar(codigo);
        }

        return () => link.remove();

    }, []);

    const anteriores = reserva?.servicios || [];

    const servicios = [

        ...catalogo.map(servicio => {

            const anterior = anteriores.find(
                item => item.nombre === servicio.nombre
            );

            return {

                ...servicio,

                precio: anterior
                    ? anterior.precio
                    : servicio.precio,

                retirado: false
            };
        }),

        ...anteriores
            .filter(anterior =>
                !catalogo.some(
                    servicio => servicio.nombre === anterior.nombre
                )
            )
            .map(anterior => ({

                ...anterior,

                retirado: true
            }))
    ];

    function cambiarCantidad(nombre, cantidad) {

        setCantidades(anterior => ({

            ...anterior,

            [nombre]: cantidad
        }));

        setError("");
        setMensaje("");
    }

    const totalServicios = servicios.reduce(
        (total, servicio) =>

            total +
            Number(cantidades[servicio.nombre] || 0) *
            servicio.precio,

        0
    );

    async function consultar(e) {

        e.preventDefault();

        await buscar(codigo);
    }

    async function guardar(e) {

        e.preventDefault();

        if (!reserva || cargando) {

            return;
        }

        setError("");
        setMensaje("");

        const cantidadesInvalidas = servicios.some(servicio => {

            const cantidad = Number(
                cantidades[servicio.nombre] || 0
            );

            return !Number.isInteger(cantidad) ||
                cantidad < 0 ||
                cantidad > 1000 ||
                (
                    servicio.retirado &&
                    cantidad > servicio.cantidad
                );
        });

        if (cantidadesInvalidas) {

            setError("Ingresa cantidades válidas.");

            return;
        }

        const items = servicios

            .filter(servicio =>
                Number(cantidades[servicio.nombre]) > 0
            )

            .map(servicio => ({

                nombre: servicio.nombre,

                cantidad: Number(
                    cantidades[servicio.nombre]
                )
            }));

        setCargando(true);

        try {

            const actualizada = await api(

                "/reservas/" +
                encodeURIComponent(reserva.codigo) +
                "/servicios",

                "PUT",

                items
            );

            setReserva(actualizada);
            cargarCantidades(actualizada);

            setMensaje(
                "Servicios actualizados correctamente."
            );

        } catch (e) {

            setError(e.message);

        } finally {

            setCargando(false);
        }
    }

    return (

        <>

            <main className="container my-5">

                <h1>Servicios adicionales</h1>

                <p>
                    Personaliza tu estadía contratando
                    los servicios del hotel.
                </p>

                <form
                    onSubmit={consultar}
                    className="row g-3 align-items-end"
                >

                    <div className="col-md-8">

                        <label
                            htmlFor="codigoReserva"
                            className="form-label"
                        >
                            Código de reserva
                        </label>

                        <input
                            id="codigoReserva"
                            className="form-control"
                            value={codigo}
                            onChange={e => {

                                setCodigo(e.target.value);
                                setReserva(null);
                                setCantidades({});
                                setError("");
                                setMensaje("");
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

                {reserva && (

                    <section className="card shadow-sm mt-4">

                        <div className="card-body">

                            <h3>Reserva {reserva.codigo}</h3>

                            <p>
                                <strong>Huésped: </strong>
                                {reserva.nombre} {reserva.apellido}
                            </p>

                            <p>
                                <strong>Habitación: </strong>
                                {reserva.habitacion}
                            </p>

                            <p>
                                <strong>Estado: </strong>
                                {reserva.estado}
                            </p>

                            <hr />

                            <h4>Selecciona tus servicios</h4>

                            <form onSubmit={guardar}>

                                <div className="table-responsive">

                                    <table className="table table-bordered align-middle">

                                        <thead>

                                            <tr>

                                                <th>Servicio</th>
                                                <th>Precio unitario</th>
                                                <th>Cantidad</th>
                                                <th>Subtotal</th>

                                            </tr>

                                        </thead>

                                        <tbody>

                                            {servicios.map(servicio => (

                                                <tr key={servicio.nombre}>

                                                    <td>

                                                        {servicio.nombre}

                                                        {servicio.retirado && (

                                                            <small className="d-block text-muted">
                                                                Fuera del catálogo actual
                                                            </small>

                                                        )}

                                                    </td>

                                                    <td>
                                                        {moneda(servicio.precio)}
                                                    </td>

                                                    <td>

                                                        <input
                                                            type="number"
                                                            className="form-control"
                                                            aria-label={
                                                                "Cantidad de " +
                                                                servicio.nombre
                                                            }
                                                            min="0"
                                                            max={
                                                                servicio.retirado
                                                                    ? servicio.cantidad
                                                                    : 1000
                                                            }
                                                            step="1"
                                                            value={
                                                                cantidades[servicio.nombre] ?? 0
                                                            }
                                                            onChange={e =>
                                                                cambiarCantidad(
                                                                    servicio.nombre,
                                                                    e.target.value
                                                                )
                                                            }
                                                            disabled={cargando}
                                                            style={{ maxWidth: 110 }}
                                                        />

                                                    </td>

                                                    <td>

                                                        {moneda(
                                                            Number(
                                                                cantidades[servicio.nombre] || 0
                                                            ) * servicio.precio
                                                        )}

                                                    </td>

                                                </tr>

                                            ))}

                                        </tbody>

                                        <tfoot>

                                            <tr>

                                                <th
                                                    colSpan="3"
                                                    className="text-end"
                                                >
                                                    Total estimado
                                                </th>

                                                <th>
                                                    {moneda(totalServicios)}
                                                </th>

                                            </tr>

                                        </tfoot>

                                    </table>

                                </div>

                                {servicios.length === 0 && (

                                    <p className="text-muted">
                                        No existen servicios disponibles.
                                    </p>
                                )}

                                <div className="alert alert-info">

                                    Puedes modificar las cantidades
                                    de los servicios contratados.

                                    El backend comprobará que el
                                    nuevo total sea válido y no
                                    resulte inferior al monto pagado.

                                </div>

                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={
                                        cargando ||
                                        servicios.length === 0
                                    }
                                >
                                    {cargando
                                        ? "Guardando..."
                                        : "Guardar servicios"}
                                </button>

                            </form>

                            <hr />

                            <p>

                                Total servicios registrados:
                                {" "}

                                <strong>
                                    {moneda(reserva.totalServicios)}
                                </strong>

                            </p>

                            <h4>

                                Total reserva:
                                {" "}

                                {moneda(reserva.total)}

                            </h4>

                            <a
                                href={
                                    "/rf03-estado-de-reserva?codigo=" +
                                    encodeURIComponent(reserva.codigo)
                                }
                                className="btn btn-success mt-3"
                            >
                                Ver detalle y pagar
                            </a>

                        </div>

                    </section>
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

            <footer className="text-center py-4 border-top">

                <p className="mb-0">
                    © 2026 Hotel Descanso Total · Viña del Mar, Chile
                </p>

            </footer>

        </>
    );
}