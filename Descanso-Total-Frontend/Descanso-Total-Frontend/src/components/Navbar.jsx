import React, { useState } from "react";
import { inicioRol, esPersonal } from "../routes/permisos";
import { logout } from "../services/api";

export default function Navbar({ user }) {

    const [menuAbierto, setMenuAbierto] = useState(false);
    const [cuentaAbierta, setCuentaAbierta] = useState(false);

    const enlaces = [
        ["/", "Inicio"],
        ["/rf01-disponibilidad", "Habitaciones"],
        ["/rf02-registrar-reserva", "Reservar"],
        ["/nosotros", "Nosotros"],
        ["/contacto", "Contacto"]
    ];

    function cerrarMenus() {

        setMenuAbierto(false);
        setCuentaAbierta(false);
    }

    return (
        <nav
            className="navbar navbar-expand-xl hotel-navbar"
            data-bs-theme="dark"
        >

            <div className="container-fluid px-3">

                <a
                    className="navbar-brand"
                    href="/"
                    onClick={cerrarMenus}
                >
                <img
                    src="/images/logo-dt.svg"
                    alt="Hotel Descanso Total"
                    width="250"
                />
                </a>

                <button
                    className="navbar-toggler"
                    type="button"
                    aria-label="Mostrar menú"
                    aria-expanded={menuAbierto}
                    onClick={() => setMenuAbierto(!menuAbierto)}
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className={
                    "collapse navbar-collapse" +
                    (menuAbierto ? " show" : "")
                }>

                    <ul className="navbar-nav ms-auto align-items-xl-center">

                        {enlaces.map(([url, nombre]) => (
                            <li className="nav-item" key={url}>
                                <a
                                    className="nav-link px-xl-2"
                                    href={url}
                                    onClick={cerrarMenus}
                                >
                                    {nombre}
                                </a>
                            </li>
                        ))}

                        {user?.rol === "CLIENTE" && (
                            <li className="nav-item">
                                <a
                                    className="nav-link"
                                    href="/mis-reservas"
                                    onClick={cerrarMenus}
                                >
                                    Mis reservas
                                </a>
                            </li>
                        )}

                        {esPersonal(user?.rol) && (
                            <li className="nav-item">
                                <a
                                    className="nav-link"
                                    href={inicioRol(user.rol)}
                                    onClick={cerrarMenus}
                                >
                                    Panel administrativo
                                </a>
                            </li>
                        )}

                        {!user ? (

                            <li className="nav-item">
                                <a
                                    className="nav-link hotel-cuenta"
                                    href="/login"
                                    onClick={cerrarMenus}
                                >
                                    <i className="bi bi-person-circle me-1"></i>
                                    Mi cuenta
                                </a>
                            </li>

                        ) : (

                            <li className="nav-item dropdown">

                                <button
                                    type="button"
                                    className="nav-link dropdown-toggle hotel-cuenta"
                                    aria-expanded={cuentaAbierta}
                                    aria-controls="menuCuenta"
                                    onClick={() =>
                                        setCuentaAbierta(!cuentaAbierta)
                                    }
                                >
                                    <i className="bi bi-person-circle me-1"></i>
                                    Mi cuenta
                                </button>

                               <ul
                                    id="menuCuenta"
                                    data-bs-theme="light"
                                    className={
                                        "dropdown-menu dropdown-menu-end" +
                                        (cuentaAbierta ? " show" : "")
                                    }
                                >

                                    <li>
                                        <span className="dropdown-header">
                                            {user.nombre}
                                        </span>
                                    </li>

                                    <li>
                                        <a
                                            className="dropdown-item"
                                            href="/mi-cuenta"
                                            onClick={cerrarMenus}
                                        >
                                            Mi perfil
                                        </a>
                                    </li>

                                    {user.rol === "CLIENTE" && (
                                        <li>
                                            <a
                                                className="dropdown-item"
                                                href="/mis-reservas"
                                                onClick={cerrarMenus}
                                            >
                                                Mis reservas
                                            </a>
                                        </li>
                                    )}

                                    <li>
                                        <hr className="dropdown-divider" />
                                    </li>

                                    <li>
                                        <button
                                            type="button"
                                            className="dropdown-item text-danger"
                                            onClick={logout}
                                        >
                                            <i className="bi bi-box-arrow-right me-2"></i>
                                            Cerrar sesión
                                        </button>
                                    </li>

                                </ul>

                            </li>
                        )}

                    </ul>

                </div>

            </div>

        </nav>
    );
}