import React, { useEffect } from "react";

export default function Page2() {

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

    const valores = [
        {
            icono: "bi-award",
            titulo: "Calidad",
            descripcion: "Buscamos la excelencia en cada detalle de tu estadía."
        },
        {
            icono: "bi-heart",
            titulo: "Hospitalidad",
            descripcion: "Entregamos una atención cercana y personalizada."
        },
        {
            icono: "bi-shield-check",
            titulo: "Confianza",
            descripcion: "Trabajamos para ofrecer una experiencia segura y confiable."
        },
        {
            icono: "bi-flower1",
            titulo: "Bienestar",
            descripcion: "Creamos espacios pensados para tu descanso y tranquilidad."
        }
    ];

    return (
        <>
            <main className="hotel-nosotros">

                <section className="hotel-banner">

                    <img
                        src="/images/hotel.webp"
                        alt="Hotel Descanso Total"
                    />

                    <div className="hotel-banner-overlay"></div>

                    <div className="container hotel-banner-contenido">

                        <span className="hotel-etiqueta">
                            CONOCE NUESTRA HISTORIA
                        </span>

                        <h1>Sobre nosotros</h1>

                        <p>
                            Hospitalidad, tranquilidad y comodidad frente al mar.
                        </p>

                    </div>

                </section>

                <section className="hotel-presentacion">

                    <div className="container">

                        <div className="row align-items-center g-5">

                            <div className="col-lg-6">

                                <img
                                    src="/images/hotel.webp"
                                    alt="Fachada del Hotel Descanso Total"
                                    className="hotel-presentacion-imagen"
                                />

                            </div>

                            <div className="col-lg-6">

                                <span className="hotel-etiqueta">
                                    DESDE 2010
                                </span>

                                <h2>Nuestra historia</h2>

                                <p>
                                    Hotel Descanso Total nació en el año
                                    2010 en Viña del Mar, con el propósito
                                    de entregar una experiencia de alojamiento
                                    cómoda, tranquila y cercana al mar.
                                </p>

                                <p>
                                    Somos un hotel cuatro estrellas que
                                    combina instalaciones de calidad,
                                    atención personalizada y espacios
                                    diseñados para el descanso de
                                    nuestros huéspedes.
                                </p>

                                <div className="hotel-estrellas">
                                    ★ ★ ★ ★
                                </div>

                            </div>

                        </div>

                    </div>

                </section>

                <section className="hotel-cifras">

                    <div className="container">

                        <div className="row g-4 text-center">

                            <div className="col-6 col-lg-3">
                                <i className="bi bi-door-open"></i>
                                <h2>80</h2>
                                <p>Habitaciones</p>
                            </div>

                            <div className="col-6 col-lg-3">
                                <i className="bi bi-cup-hot"></i>
                                <h2>2</h2>
                                <p>Restaurantes</p>
                            </div>

                            <div className="col-6 col-lg-3">
                                <i className="bi bi-calendar-event"></i>
                                <h2>3</h2>
                                <p>Salones de eventos</p>
                            </div>

                            <div className="col-6 col-lg-3">
                                <i className="bi bi-flower1"></i>
                                <h2>1</h2>
                                <p>Spa</p>
                            </div>

                        </div>

                    </div>

                </section>

                <section className="hotel-proposito">

                    <div className="container">

                        <div className="row g-4">

                            <div className="col-md-6">

                                <article className="hotel-proposito-card">

                                    <i className="bi bi-bullseye"></i>

                                    <h2>Nuestra misión</h2>

                                    <p>
                                        Entregar una experiencia de
                                        alojamiento cómoda y confiable,
                                        acompañada de una atención cercana,
                                        servicios de calidad y un ambiente
                                        de tranquilidad.
                                    </p>

                                </article>

                            </div>

                            <div className="col-md-6">

                                <article className="hotel-proposito-card">

                                    <i className="bi bi-eye"></i>

                                    <h2>Nuestra visión</h2>

                                    <p>
                                        Ser un hotel reconocido en Viña
                                        del Mar por la excelencia de
                                        nuestros servicios, la innovación
                                        y el compromiso con la satisfacción
                                        de nuestros huéspedes.
                                    </p>

                                </article>

                            </div>

                        </div>

                    </div>

                </section>

                <section className="hotel-valores">

                    <div className="container">

                        <div className="text-center mb-5">

                            <span className="hotel-etiqueta">
                                LO QUE NOS DEFINE
                            </span>

                            <h2>Nuestros valores</h2>

                        </div>

                        <div className="row g-4">

                            {valores.map((valor) => (

                                <div
                                    className="col-sm-6 col-lg-3"
                                    key={valor.titulo}
                                >

                                    <article className="hotel-valor-card">

                                        <i className={
                                            "bi " + valor.icono
                                        }></i>

                                        <h3>{valor.titulo}</h3>

                                        <p>{valor.descripcion}</p>

                                    </article>

                                </div>

                            ))}

                        </div>

                    </div>

                </section>

                <section className="hotel-invitacion">

                    <div className="container text-center">

                        <h2>Tu próximo descanso comienza aquí</h2>

                        <p>
                            Descubre una nueva experiencia frente al mar.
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