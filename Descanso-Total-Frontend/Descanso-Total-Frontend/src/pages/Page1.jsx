import React, { useEffect } from "react";

export default function Page1() {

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

    const instalaciones = [
        {
            icono: "bi-door-open",
            titulo: "80 habitaciones",
            descripcion: "Confort y calidad"
        },
        {
            icono: "bi-flower1",
            titulo: "Spa",
            descripcion: "Relajación y bienestar"
        },
        {
            icono: "bi-cup-hot",
            titulo: "2 restaurantes",
            descripcion: "Experiencia gastronómica"
        },
        {
            icono: "bi-calendar-event",
            titulo: "3 salones de eventos",
            descripcion: "Reuniones y celebraciones"
        }
    ];

    return (
        <>
            <main className="hotel-inicio">

                <section className="hotel-hero">

                    <img
                        className="hotel-hero-imagen"
                        src="/images/portada.webp"
                        alt="Habitación con vista al mar"
                    />

                    <div className="hotel-hero-overlay"></div>

                    <div className="container hotel-hero-contenido">

                        <span className="hotel-etiqueta">
                            HOTEL 4 ESTRELLAS
                        </span>

                        <h1>Descanso Total</h1>

                        <h2>
                            Tu descanso comienza frente al mar
                        </h2>

                        <p>
                            <i className="bi bi-geo-alt me-2"></i>
                            Viña del Mar, Chile
                        </p>

                        <a
                            href="/rf01-disponibilidad"
                            className="btn btn-dorado"
                        >
                            <i className="bi bi-door-open me-2"></i>
                            Buscar habitación
                            <i className="bi bi-chevron-right ms-3"></i>
                        </a>

                    </div>

                </section>

                <section className="hotel-instalaciones">

                    <div className="container">

                        <div className="row g-4">

                            {instalaciones.map((item) => (

                                <div
                                    className="col-12 col-sm-6 col-xl-3"
                                    key={item.titulo}
                                >

                                    <div className="hotel-instalacion">

                                        <i className={
                                            "bi " + item.icono
                                        }></i>

                                        <div>
                                            <h3>{item.titulo}</h3>
                                            <p>{item.descripcion}</p>
                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>

                </section>

                <section className="hotel-presentacion">

                    <div className="container">

                        <div className="row align-items-center g-5">

                            <div className="col-lg-6">

                                <img
                                    src="/images/hotel.webp"
                                    alt="Exterior del Hotel Descanso Total"
                                    className="hotel-presentacion-imagen"
                                    loading="lazy"
                                />

                            </div>

                            <div className="col-lg-6">

                                <span className="hotel-etiqueta">
                                    SOBRE NOSOTROS
                                </span>

                                <h2>Nuestro hotel</h2>

                                <p>
                                    Descanso Total es un hotel cuatro
                                    estrellas ubicado en Viña del Mar,
                                    donde el confort y la tranquilidad
                                    se encuentran frente al mar.
                                </p>

                                <p>
                                    Disfruta de nuestras habitaciones,
                                    restaurantes, spa y espacios para
                                    eventos, diseñados para ofrecerte
                                    una experiencia inolvidable.
                                </p>

                                <a
                                    href="/nosotros"
                                    className="btn btn-outline-primary"
                                >
                                    Conocer más
                                    <i className="bi bi-chevron-right ms-2"></i>
                                </a>

                            </div>

                        </div>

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