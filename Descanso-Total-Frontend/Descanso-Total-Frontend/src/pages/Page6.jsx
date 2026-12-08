import React, { useEffect, useState } from "react";
import { api, detalle } from "../services/api";
import { categoriaHabitacion } from "../utils/habitaciones";

const moneda = valor =>
    "$" + Number(valor ?? 0).toLocaleString("es-CL");

function iconoServicio(nombre) {

    const texto = nombre.toLowerCase();

    if (texto.includes("desayuno") || texto.includes("café")) {
        return "bi-cup-hot";
    }

    if (texto.includes("spa") || texto.includes("masaje")) {
        return "bi-flower1";
    }

    if (
        texto.includes("restaurante") ||
        texto.includes("almuerzo") ||
        texto.includes("cena")
    ) {
        return "bi-fork-knife";
    }

    if (
        texto.includes("estacionamiento") ||
        texto.includes("traslado") ||
        texto.includes("transporte")
    ) {
        return "bi-car-front";
    }

    if (texto.includes("lavander")) {
        return "bi-basket";
    }

    if (texto.includes("gimnasio")) {
        return "bi-heart-pulse";
    }

    if (texto.includes("evento") || texto.includes("salón")) {
        return "bi-calendar-event";
    }

    return "bi-stars";
}

export default function Page6({ user }) {

    const params = new URLSearchParams(window.location.search);

    const esCliente = user?.rol === "CLIENTE";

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
        setCatalogo([]);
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

    function ajustarCantidad(servicio, cambio) {

        const actual = Number(
            cantidades[servicio.nombre] || 0
        );

        const maximo = servicio.retirado
            ? servicio.cantidad
            : 1000;

        const nueva = Math.max(
            0,
            Math.min(maximo, actual + cambio)
        );

        cambiarCantidad(servicio.nombre, nueva);
    }

    const seleccionados = servicios.filter(servicio =>
        Number(cantidades[servicio.nombre] || 0) > 0
    );

    const totalServicios = servicios.reduce(
        (total, servicio) =>
            total +
            Number(cantidades[servicio.nombre] || 0) *
            servicio.precio,
        0
    );

    const alojamiento = reserva
        ? reserva.precio * reserva.noches
        : 0;

    const totalEstimado = alojamiento + totalServicios;

    const hayCambios = servicios.some(servicio => {

        const anterior = anteriores.find(
            item => item.nombre === servicio.nombre
        );

        return Number(cantidades[servicio.nombre] || 0) !==
            Number(anterior?.cantidad || 0);
    });

    async function consultar(e) {

        e.preventDefault();

        if (!cargando) {
            await buscar(codigo);
        }
    }

    async function guardar(e) {

        e.preventDefault();

        if (!reserva || cargando || !hayCambios) {
            return;
        }

        setError("");
        setMensaje("");

        if (
            !["Confirmada", "Check-in"].includes(
                reserva.estado
            )
        ) {

            setError(
                "La reserva no permite modificar servicios."
            );

            return;
        }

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
            <main className="hotel-servicios">

                <section className="servicios-banner">

                    <span>
                        PERSONALIZA TU EXPERIENCIA
                    </span>

                    <h1>Servicios adicionales</h1>

                    <p>
                        Disfruta aún más tu estadía
                        en Descanso Total.
                    </p>

                </section>

                <div className="container servicios-contenido">

                    <section className="servicios-panel">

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
                                    placeholder="DT-XXXXXXXX"
                                    onChange={e => {

                                        setCodigo(e.target.value);
                                        setReserva(null);
                                        setCantidades({});
                                        setCatalogo([]);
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
                                    className="btn btn-dorado w-100"
                                    disabled={cargando}
                                >

                                    <i className="bi bi-search me-2"></i>

                                    {cargando
                                        ? "Procesando..."
                                        : "Buscar reserva"}

                                </button>

                            </div>

                        </form>

                    </section>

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

                            <i className="bi bi-check-circle me-2"></i>

                            {mensaje}

                        </div>

                    )}

                    {!reserva && !cargando && !error && (

                        <section className="servicios-panel servicios-vacio">

                            <i className="bi bi-stars"></i>

                            <h2>Complementa tu experiencia</h2>

                            <p>
                                Ingresa tu código de reserva para
                                consultar los servicios del hotel.
                            </p>

                        </section>

                    )}

                    {reserva && (

                        <>

                            <section className="servicios-reserva">

                                <div>

                                    <span>
                                        RESERVA SELECCIONADA
                                    </span>

                                    <h2>

                                        {esCliente
                                            ? categoriaHabitacion(
                                                reserva.habitacion
                                            )
                                            : reserva.habitacion}

                                    </h2>

                                    <p className="mb-1">

                                        <i className="bi bi-person me-2"></i>

                                        {reserva.nombre} {reserva.apellido}

                                    </p>

                                    <p className="mb-0">

                                        <i className="bi bi-ticket-perforated me-2"></i>

                                        {reserva.codigo}

                                    </p>

                                </div>

                                <span className="servicios-estado">
                                    {reserva.estado}
                                </span>

                            </section>

                            <form onSubmit={guardar}>

                                <fieldset disabled={cargando}>

                                    <div className="row g-4">

                                        <div className="col-lg-8">

                                            <h2 className="servicios-titulo">
                                                Complementa tu estadía
                                            </h2>

                                            <p className="text-muted mb-4">
                                                Selecciona los servicios
                                                que deseas contratar.
                                            </p>

                                            <div className="row g-3">

                                                {servicios.map(servicio => {

                                                    const cantidad = Number(
                                                        cantidades[servicio.nombre] || 0
                                                    );

                                                    const maximo = servicio.retirado
                                                        ? servicio.cantidad
                                                        : 1000;

                                                    return (

                                                        <div
                                                            className="col-md-6"
                                                            key={servicio.nombre}
                                                        >

                                                            <article className={
                                                                "servicio-tarjeta " +
                                                                (cantidad > 0
                                                                    ? "servicio-seleccionado"
                                                                    : "")
                                                            }>

                                                                <div className="servicio-icono">

                                                                    <i className={
                                                                        "bi " +
                                                                        iconoServicio(
                                                                            servicio.nombre
                                                                        )
                                                                    }></i>

                                                                </div>

                                                                <h3>
                                                                    {servicio.nombre}
                                                                </h3>

                                                                <p className="servicio-precio">

                                                                    {moneda(servicio.precio)}

                                                                    <span> / unidad</span>

                                                                </p>

                                                                {servicio.retirado && (

                                                                    <p className="servicio-retirado">

                                                                        Fuera del catálogo actual.
                                                                        Solo puedes reducir
                                                                        la cantidad contratada.

                                                                    </p>

                                                                )}

                                                                <div className="servicio-controles">

                                                                    <span>Cantidad</span>

                                                                    <div className="servicio-cantidad">

                                                                        <button
                                                                            type="button"
                                                                            className="btn"
                                                                            aria-label={
                                                                                "Disminuir " +
                                                                                servicio.nombre
                                                                            }
                                                                            disabled={cantidad <= 0}
                                                                            onClick={() =>
                                                                                ajustarCantidad(
                                                                                    servicio,
                                                                                    -1
                                                                                )
                                                                            }
                                                                        >

                                                                            <i className="bi bi-dash"></i>

                                                                        </button>

                                                                        <input
                                                                            type="number"
                                                                            className="form-control"
                                                                            aria-label={
                                                                                "Cantidad de " +
                                                                                servicio.nombre
                                                                            }
                                                                            min="0"
                                                                            max={maximo}
                                                                            step="1"
                                                                            value={
                                                                                cantidades[
                                                                                    servicio.nombre
                                                                                ] ?? 0
                                                                            }
                                                                            onChange={e =>
                                                                                cambiarCantidad(
                                                                                    servicio.nombre,
                                                                                    e.target.value
                                                                                )
                                                                            }
                                                                        />

                                                                        <button
                                                                            type="button"
                                                                            className="btn"
                                                                            aria-label={
                                                                                "Aumentar " +
                                                                                servicio.nombre
                                                                            }
                                                                            disabled={cantidad >= maximo}
                                                                            onClick={() =>
                                                                                ajustarCantidad(
                                                                                    servicio,
                                                                                    1
                                                                                )
                                                                            }
                                                                        >

                                                                            <i className="bi bi-plus"></i>

                                                                        </button>

                                                                    </div>

                                                                </div>

                                                                <div className="servicio-subtotal">

                                                                    <span>Subtotal</span>

                                                                    <strong>
                                                                        {moneda(
                                                                            cantidad *
                                                                            servicio.precio
                                                                        )}
                                                                    </strong>

                                                                </div>

                                                            </article>

                                                        </div>

                                                    );
                                                })}

                                            </div>

                                            {servicios.length === 0 && (

                                                <div className="servicios-panel">

                                                    No existen servicios disponibles.

                                                </div>

                                            )}

                                        </div>

                                        <div className="col-lg-4">

                                            <aside className="servicios-resumen">

                                                <span className="servicios-etiqueta">
                                                    TU EXPERIENCIA
                                                </span>

                                                <h2>Resumen</h2>

                                                {seleccionados.length === 0 ? (

                                                    <p className="text-muted">

                                                        No has seleccionado
                                                        servicios adicionales.

                                                    </p>

                                                ) : (

                                                    seleccionados.map(servicio => (

                                                        <div
                                                            className="servicios-dato"
                                                            key={servicio.nombre}
                                                        >

                                                            <span>

                                                                {servicio.nombre}

                                                                {" × "}

                                                                {cantidades[
                                                                    servicio.nombre
                                                                ]}

                                                            </span>

                                                            <strong>

                                                                {moneda(
                                                                    Number(
                                                                        cantidades[
                                                                            servicio.nombre
                                                                        ]
                                                                    ) *
                                                                    servicio.precio
                                                                )}

                                                            </strong>

                                                        </div>

                                                    ))
                                                )}

                                                <hr />

                                                <div className="servicios-dato">

                                                    <span>Alojamiento</span>

                                                    <strong>
                                                        {moneda(alojamiento)}
                                                    </strong>

                                                </div>

                                                <div className="servicios-dato">

                                                    <span>Servicios adicionales</span>

                                                    <strong>
                                                        {moneda(totalServicios)}
                                                    </strong>

                                                </div>

                                                <div className="servicios-total">

                                                    <span>
                                                        Total estimado de reserva
                                                    </span>

                                                    <strong>
                                                        {moneda(totalEstimado)}
                                                    </strong>

                                                </div>

                                                <div className="servicios-dato mt-3">

                                                    <span>Total registrado</span>

                                                    <strong>
                                                        {moneda(reserva.total)}
                                                    </strong>

                                                </div>

                                                {hayCambios && (

                                                    <div className="alert alert-warning mt-3">

                                                        Tienes cambios sin guardar.

                                                    </div>

                                                )}

                                                <button
                                                    type="submit"
                                                    className="btn btn-dorado w-100 mt-4"
                                                    disabled={
                                                        cargando ||
                                                        !hayCambios
                                                    }
                                                >

                                                    <i className="bi bi-check-circle me-2"></i>

                                                    {cargando
                                                        ? "Guardando..."
                                                        : "Guardar servicios"}

                                                </button>

                                                {!hayCambios && (

                                                    <a
                                                        href={
                                                            "/rf03-estado-de-reserva?codigo=" +
                                                            encodeURIComponent(
                                                                reserva.codigo
                                                            )
                                                        }
                                                        className="btn btn-outline-primary w-100 mt-3"
                                                    >

                                                        Ver detalle y pagar

                                                    </a>

                                                )}

                                                <p className="servicios-nota">

                                                    El sistema validará que el
                                                    nuevo total no sea inferior
                                                    al monto ya pagado.

                                                </p>

                                                {error && (

                                                    <div
                                                        className="alert alert-danger mt-3 mb-0"
                                                        role="alert"
                                                    >
                                                        {error}
                                                    </div>

                                                )}

                                                {mensaje && (

                                                    <div
                                                        className="alert alert-success mt-3 mb-0"
                                                        role="status"
                                                    >
                                                        {mensaje}
                                                    </div>

                                                )}

                                            </aside>

                                        </div>

                                    </div>

                                </fieldset>

                            </form>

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

            <footer className="hotel-footer">

                <div className="container">

                    <div className="row g-4 align-items-center">

                        <div className="col-md-6">

                            <img
                                src="/images/logo-dt.svg"
                                alt="Hotel Descanso Total"
                                width="260"
                            />

                        </div>

                        <div className="col-md-6 text-md-end">

                            <a href="/contacto#informacion-contacto">

                                <i className="bi bi-envelope me-2"></i>

                                Información de contacto

                            </a>

                        </div>

                    </div>

                    <hr />

                    <p className="text-center mb-0">

                        © 2026 Hotel Descanso Total · Viña del Mar, Chile

                    </p>

                </div>

            </footer>
        </>
    );
}