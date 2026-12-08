import React, { useEffect, useState } from "react";

export default function Page0() {

    const [mensajeValidado, setMensajeValidado] = useState(false);

    useEffect(() => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "/styles/LandingPage-estilos.css";
        link.setAttribute("data-page-style", "");
        document.head.appendChild(link);

        return () => {
            link.remove();
        };
    }, []);

    function enviarMensaje(e) {

        e.preventDefault();

        const formulario = e.currentTarget;

        if (!formulario.reportValidity()) {
            return;
        }

        setMensajeValidado(true);
    }

    return (
        <>
            <main className="hotel-contacto">

                <section className="hotel-banner">

                    <img
                        src="/images/hotel.webp"
                        alt="Hotel Descanso Total"
                    />

                    <div className="hotel-banner-overlay"></div>

                    <div className="container hotel-banner-contenido">

                        <span className="hotel-etiqueta">
                            ESTAMOS PARA AYUDARTE
                        </span>

                        <h1>Contáctanos</h1>

                        <p>
                            Comienza a planificar tu próxima
                            estadía frente al mar.
                        </p>

                    </div>

                </section>

                <section className="hotel-contacto-seccion">

                    <div className="container">

                        <div className="row g-0 hotel-contacto-panel">

                            <div className="col-lg-5">

                                <aside
                                    id="informacion-contacto"
                                    className="hotel-contacto-info"
                                >

                                    <span className="hotel-etiqueta">
                                        INFORMACIÓN DE CONTACTO
                                    </span>

                                    <h2>Hablemos</h2>

                                    <p className="hotel-contacto-intro">
                                        ¿Tienes dudas sobre nuestras
                                        habitaciones, reservas o servicios?
                                        Estamos encantados de ayudarte.
                                    </p>

                                    <div className="hotel-contacto-dato">

                                        <i className="bi bi-geo-alt"></i>

                                        <div>
                                            <h3>Ubicación</h3>
                                            <p>Viña del Mar, Chile</p>
                                        </div>

                                    </div>

                                    <div className="hotel-contacto-dato">

                                        <i className="bi bi-telephone"></i>

                                        <div>
                                            <h3>Teléfono</h3>
                                            <p>+56 9 1234 5678</p>
                                        </div>

                                    </div>

                                    <div className="hotel-contacto-dato">

                                        <i className="bi bi-envelope"></i>

                                        <div>
                                            <h3>Correo electrónico</h3>
                                            <p>
                                                contacto@descansototal.cl
                                            </p>
                                        </div>

                                    </div>

                                    <div className="hotel-contacto-marca">

                                        <img
                                            src="/images/logo-dt.svg"
                                            alt="Hotel Descanso Total"
                                            width="260"
                                        />

                                        <p>
                                            Tu descanso comienza
                                            frente al mar.
                                        </p>

                                    </div>

                                </aside>

                            </div>

                            <div className="col-lg-7">

                                <div className="hotel-contacto-formulario">

                                    <span className="hotel-etiqueta">
                                        ESCRÍBENOS
                                    </span>

                                    <h2>Envíanos un mensaje</h2>

                                    <p className="mb-4">
                                        Completa los siguientes datos
                                        con tu consulta.
                                    </p>

                                    {mensajeValidado && (

                                        <div
                                            className="alert alert-info"
                                            role="status"
                                        >
                                            Los datos del formulario son
                                            válidos. El servicio de envío
                                            de mensajes todavía no está
                                            habilitado.
                                        </div>

                                    )}

                                    <form
                                        id="contactoForm"
                                        className="row g-4"
                                        onSubmit={enviarMensaje}
                                        onChange={() =>
                                            setMensajeValidado(false)
                                        }
                                    >

                                        <div className="col-md-6">

                                            <label
                                                htmlFor="nombre"
                                                className="form-label"
                                            >
                                                Nombre completo
                                            </label>

                                            <input
                                                type="text"
                                                className="form-control"
                                                id="nombre"
                                                name="nombre"
                                                placeholder="Ingresa tu nombre"
                                                autoComplete="name"
                                                minLength={2}
                                                maxLength={100}
                                                required
                                            />

                                        </div>

                                        <div className="col-md-6">

                                            <label
                                                htmlFor="email"
                                                className="form-label"
                                            >
                                                Correo electrónico
                                            </label>

                                            <input
                                                type="email"
                                                className="form-control"
                                                id="email"
                                                name="email"
                                                placeholder="correo@ejemplo.com"
                                                autoComplete="email"
                                                maxLength={254}
                                                required
                                            />

                                        </div>

                                        <div className="col-12">

                                            <label
                                                htmlFor="asunto"
                                                className="form-label"
                                            >
                                                Asunto
                                            </label>

                                            <select
                                                id="asunto"
                                                name="asunto"
                                                className="form-select"
                                                defaultValue=""
                                                required
                                            >

                                                <option value="" disabled>
                                                    Selecciona un asunto
                                                </option>

                                                <option value="reservas">
                                                    Reservas y disponibilidad
                                                </option>

                                                <option value="habitaciones">
                                                    Habitaciones
                                                </option>

                                                <option value="servicios">
                                                    Servicios del hotel
                                                </option>

                                                <option value="eventos">
                                                    Eventos y celebraciones
                                                </option>

                                                <option value="otros">
                                                    Otras consultas
                                                </option>

                                            </select>

                                        </div>

                                        <div className="col-12">

                                            <label
                                                htmlFor="mensaje"
                                                className="form-label"
                                            >
                                                Mensaje
                                            </label>

                                            <textarea
                                                className="form-control"
                                                id="mensaje"
                                                name="mensaje"
                                                rows="6"
                                                placeholder="Escribe tu consulta aquí..."
                                                minLength={10}
                                                maxLength={2000}
                                                required
                                            ></textarea>

                                        </div>

                                        <div className="col-12">

                                            <p className="hotel-contacto-aviso">
                                                <i className="bi bi-info-circle me-2"></i>
                                                Todos los campos son obligatorios.
                                            </p>

                                            <button
                                                type="submit"
                                                className="btn btn-dorado"
                                            >
                                                <i className="bi bi-send me-2"></i>
                                                Enviar mensaje
                                            </button>

                                        </div>

                                    </form>

                                </div>

                            </div>

                        </div>

                    </div>

                </section>

                <section className="hotel-invitacion">

                    <div className="container text-center">

                        <h2>¿Estás planeando tu próxima estadía?</h2>

                        <p>
                            Consulta nuestras habitaciones
                            y encuentra el espacio ideal para ti.
                        </p>

                        <a
                            href="/rf01-disponibilidad"
                            className="btn btn-dorado"
                        >
                            Buscar habitación
                            <i className="bi bi-chevron-right ms-2"></i>
                        </a>

                    </div>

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

                            <h5>Explora nuestro hotel</h5>

                            <a href="/">Inicio</a>
                            <a href="/rf01-disponibilidad">Habitaciones</a>
                            <a href="/nosotros">Nosotros</a>
                            <a href="/contacto">Contacto</a>

                        </div>

                        <div className="col-lg-4 col-md-6">

                            <h5>Encuéntranos</h5>

                            <p>
                                <i className="bi bi-geo-alt me-2"></i>
                                Viña del Mar, Chile
                            </p>

                            <a href="#informacion-contacto">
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