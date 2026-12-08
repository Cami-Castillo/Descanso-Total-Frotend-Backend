import React, { useEffect, useState } from "react";
import { disponibilidad } from "../services/api";
import {
    agruparHabitaciones,
    imagenHabitacion,
    descripcionHabitacion
} from "../utils/habitaciones";

const hoy = () => {

    const d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const moneda = numero =>
    "$" + Number(numero).toLocaleString("es-CL");

const fecha = valor =>
    valor ? valor.split("-").reverse().join("-") : "";

export default function Page3() {

    const [entrada, setEntrada] = useState("");
    const [salida, setSalida] = useState("");
    const [personas, setPersonas] = useState("");
    const [habitaciones, setHabitaciones] = useState([]);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [buscando, setBuscando] = useState(false);
    const [mostrarResultados, setMostrarResultados] = useState(false);

    useEffect(() => {

        const link = document.createElement("link");

        link.rel = "stylesheet";
        link.href = "/styles/RF01-Disponibilidad-estilos.css";

        document.head.appendChild(link);

        return () => link.remove();

    }, []);

    function limpiarResultados() {

        setHabitaciones([]);
        setMensaje("");
        setError("");
        setMostrarResultados(false);
    }

    async function buscarHabitaciones(event) {

        event.preventDefault();

        if (buscando) {
            return;
        }

        limpiarResultados();

        if (!entrada || !salida || !personas) {

            setError(
                "Debes ingresar ambas fechas y la cantidad de huéspedes."
            );

            return;
        }

        if (entrada < hoy()) {

            setError(
                "La fecha de entrada no puede ser anterior a hoy."
            );

            return;
        }

        if (salida <= entrada) {

            setError(
                "La fecha de salida debe ser posterior a la entrada."
            );

            return;
        }

        const cantidad = Number(personas);

        if (!Number.isInteger(cantidad) || cantidad < 1) {

            setError(
                "Selecciona una cantidad válida de huéspedes."
            );

            return;
        }

        setBuscando(true);

        try {

            const disponibles = await disponibilidad(
                entrada,
                salida,
                cantidad
            );

            setHabitaciones(disponibles);
            setMostrarResultados(true);

            if (disponibles.length === 0) {

                setMensaje(
                    "No existen habitaciones disponibles para las fechas seleccionadas."
                );

            } else {

                setMensaje(
                    `Encontramos ${disponibles.length} habitaciones disponibles.`
                );
            }

        } catch (e) {

            setError(
                e.message || "No fue posible consultar la disponibilidad."
            );

        } finally {

            setBuscando(false);
        }
    }

    const grupos = agruparHabitaciones(habitaciones);

    const noches =
        entrada && salida && salida > entrada
            ? Math.round(
                (Date.parse(salida) - Date.parse(entrada)) / 86400000
            )
            : 0;

    return (
        <>
            <main className="hotel-habitaciones">

                <section className="habitaciones-banner">

                    <img
                        src="/images/portada.webp"
                        alt="Habitación del Hotel Descanso Total"
                    />

                    <div className="habitaciones-overlay"></div>

                    <div className="container habitaciones-banner-texto">

                        <span>CONFORT Y TRANQUILIDAD</span>

                        <h1>Nuestras habitaciones</h1>

                        <p>
                            Encuentra el espacio ideal para disfrutar
                            de tu próxima estadía frente al mar.
                        </p>

                    </div>

                </section>

                <section className="container habitaciones-contenido">

                    <div className="habitaciones-buscador">

                        <h2>Planifica tu estadía</h2>

                        <p>
                            Selecciona las fechas y la cantidad de huéspedes.
                        </p>

                        <form onSubmit={buscarHabitaciones}>

                            <div className="row g-3 align-items-end">

                                <div className="col-md-6 col-xl-3">

                                    <label
                                        htmlFor="entrada"
                                        className="form-label"
                                    >
                                        <i className="bi bi-calendar-event me-2"></i>
                                        Entrada
                                    </label>

                                    <input
                                        type="date"
                                        id="entrada"
                                        className="form-control"
                                        value={entrada}
                                        min={hoy()}
                                        disabled={buscando}
                                        onChange={e => {

                                            setEntrada(e.target.value);
                                            limpiarResultados();

                                        }}
                                        required
                                    />

                                </div>

                                <div className="col-md-6 col-xl-3">

                                    <label
                                        htmlFor="salida"
                                        className="form-label"
                                    >
                                        <i className="bi bi-calendar-check me-2"></i>
                                        Salida
                                    </label>

                                    <input
                                        type="date"
                                        id="salida"
                                        className="form-control"
                                        value={salida}
                                        min={entrada || hoy()}
                                        disabled={buscando}
                                        onChange={e => {

                                            setSalida(e.target.value);
                                            limpiarResultados();

                                        }}
                                        required
                                    />

                                </div>

                                <div className="col-md-6 col-xl-3">

                                    <label
                                        htmlFor="personas"
                                        className="form-label"
                                    >
                                        <i className="bi bi-people me-2"></i>
                                        Huéspedes
                                    </label>

                                    <select
                                        id="personas"
                                        className="form-select"
                                        value={personas}
                                        disabled={buscando}
                                        onChange={e => {

                                            setPersonas(e.target.value);
                                            limpiarResultados();

                                        }}
                                        required
                                    >

                                        <option value="">
                                            Seleccionar
                                        </option>

                                        {[1, 2, 3, 4, 5].map(numero => (

                                            <option
                                                key={numero}
                                                value={numero}
                                            >
                                                {numero} {numero === 1
                                                    ? "huésped"
                                                    : "huéspedes"}
                                            </option>

                                        ))}

                                    </select>

                                </div>

                                <div className="col-md-6 col-xl-3">

                                    <button
                                        type="submit"
                                        className="btn btn-dorado w-100"
                                        disabled={buscando}
                                    >

                                        {buscando ? (

                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Buscando...
                                            </>

                                        ) : (

                                            <>
                                                <i className="bi bi-search me-2"></i>
                                                Buscar disponibilidad
                                            </>

                                        )}

                                    </button>

                                </div>

                            </div>

                        </form>

                        {error && (

                            <div
                                className="alert alert-danger mt-4 mb-0"
                                role="alert"
                            >
                                {error}
                            </div>

                        )}

                    </div>

                    {!mostrarResultados && !buscando && (

                        <section className="habitaciones-bienvenida">

                            <span>DISEÑADAS PARA TU DESCANSO</span>

                            <h2>Una habitación para cada ocasión</h2>

                            <p>
                                Consulta la disponibilidad de nuestras
                                habitaciones y encuentra la opción
                                perfecta para tu estadía.
                            </p>

                            <div className="row g-4 mt-3">

                                {[
                                    ["bi-moon-stars", "Descanso"],
                                    ["bi-heart", "Comodidad"],
                                    ["bi-shield-check", "Confianza"]
                                ].map(([icono, titulo]) => (

                                    <div
                                        className="col-md-4"
                                        key={titulo}
                                    >

                                        <div className="habitaciones-beneficio">

                                            <i className={"bi " + icono}></i>

                                            <h3>{titulo}</h3>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        </section>

                    )}

                    {mostrarResultados && (

                        <section
                            id="resultados"
                            className="habitaciones-resultados"
                            aria-live="polite"
                        >

                            <h2>Habitaciones disponibles</h2>

                            <p>
                                {fecha(entrada)} al {fecha(salida)}
                                {" · "}
                                {personas} huésped(es)
                                {" · "}
                                {noches} noche(s)
                            </p>

                            <div className={
                                "alert " +
                                (grupos.length > 0
                                    ? "alert-success"
                                    : "alert-warning")
                            }>
                                {mensaje}
                            </div>

                            <div className="row g-4">

                                {grupos.map(grupo => {

                                    const habitacion =
                                        grupo.habitaciones[0];

                                    const url =
                                        "/rf02-registrar-reserva?" +
                                        new URLSearchParams({
                                            habitacion: habitacion.clave,
                                            entrada: entrada,
                                            salida: salida,
                                            huespedes: personas
                                        }).toString();

                                    return (

                                        <div
                                            className="col-md-6 col-xl-4"
                                            key={grupo.id}
                                        >

                                            <article className="habitacion-card">

                                                <img
                                                    src={imagenHabitacion(
                                                        grupo.categoria
                                                    )}
                                                    alt={grupo.categoria}
                                                    loading="lazy"
                                                    onError={e => {

                                                        if (!e.currentTarget.src.endsWith("/images/portada.webp")) {

                                                            e.currentTarget.src =
                                                                "/images/portada.webp";
                                                        }

                                                    }}
                                                />

                                                <div className="habitacion-card-body">

                                                    <span className="habitacion-disponible">

                                                        <i className="bi bi-check-circle me-1"></i>

                                                        {grupo.habitaciones.length}
                                                        {" disponibles"}

                                                    </span>

                                                    <h3>{grupo.categoria}</h3>

                                                    <p>
                                                        {descripcionHabitacion(
                                                            grupo.categoria
                                                        )}
                                                    </p>

                                                    <div className="habitacion-capacidad">

                                                        <i className="bi bi-people me-2"></i>

                                                        Hasta {grupo.capacidad}
                                                        {" huésped(es)"}

                                                    </div>

                                                    <hr />

                                                    <div className="habitacion-precio">

                                                        <strong>
                                                            {moneda(grupo.precio)}
                                                        </strong>

                                                        <span> / noche</span>

                                                    </div>

                                                    <p className="habitacion-total">

                                                        Total estimado:
                                                        {" "}
                                                        {moneda(
                                                            grupo.precio * noches
                                                        )}

                                                    </p>

                                                    <a
                                                        href={url}
                                                        className="btn btn-dorado w-100"
                                                    >

                                                        Seleccionar habitación

                                                        <i className="bi bi-chevron-right ms-2"></i>

                                                    </a>

                                                </div>

                                            </article>

                                        </div>
                                    );
                                })}

                            </div>

                        </section>

                    )}

                </section>

            </main>

            <footer className="hotel-footer">

                <div className="container">

                    <div className="row g-4">

                        <div className="col-lg-5">

                            <img
                                src="/images/logo-dt.svg"
                                alt="Hotel Descanso Total"
                                width="280"
                            />

                            <p className="mt-3">
                                Tu descanso comienza frente al mar.
                            </p>

                        </div>

                        <div className="col-lg-3 col-md-6">

                            <h5 className="text-white">
                                Explora nuestro hotel
                            </h5>

                            <div className="d-flex flex-column gap-2">

                                <a href="/">Inicio</a>

                                <a href="/rf01-disponibilidad">
                                    Habitaciones
                                </a>

                                <a href="/nosotros">Nosotros</a>

                                <a href="/contacto">Contacto</a>

                            </div>

                        </div>

                        <div className="col-lg-4 col-md-6">

                            <h5 className="text-white">
                                Encuéntranos
                            </h5>

                            <p>
                                <i className="bi bi-geo-alt me-2"></i>
                                Viña del Mar, Chile
                            </p>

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