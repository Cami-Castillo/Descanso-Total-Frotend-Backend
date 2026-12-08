import React, { useState } from "react";
import { permitido } from "../routes/permisos";
import { logout } from "../services/api";

export default function NavbarAdmin({ user }) {

    const [menuAbierto, setMenuAbierto] = useState(false);
    const [cuentaAbierta, setCuentaAbierta] = useState(false);

    const enlaces = [
        ["/rf06-gestionar-reservas", "Reservas"],
        ["/rf07-check-in", "Check-in"],
        ["/rf08-gestionar-limpieza", "Limpieza"],
        ["/rf09-check-out-y-cobro", "Check-out"],
        ["/admin/usuarios", "Usuarios"],
        ["/admin/habitaciones", "Habitaciones"],
        ["/admin/servicios", "Servicios"],
        ["/rf10-reportes", "Reportes"]
    ];

    function cerrarMenus() {

        setMenuAbierto(false);
        setCuentaAbierta(false);
    }

    return (
        <nav
            className="navbar navbar-expand-xl hotel-navbar hotel-navbar-admin"
            data-bs-theme="dark"
        >

            <div className="container-fluid">

                <a
                    className="navbar-brand"
                    href="/"
                    onClick={cerrarMenus}
                >
                    <img
                    src="/images/logo-dt.svg"
                    alt="Hotel Descanso Total"
                    width="215"
                />
                </a>

                <button
                    className="navbar-toggler"
                    type="button"
                    aria-label="Mostrar menú administrativo"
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

                        {enlaces
                            .filter(([url]) => permitido(url, user?.rol))
                            .map(([url, nombre]) => (

                                <li className="nav-item" key={url}>

                                    <a
                                        className="nav-link px-2"
                                        href={url}
                                        onClick={cerrarMenus}
                                    >
                                        {nombre}
                                    </a>

                                </li>
                            ))}

                        <li className="nav-item dropdown">

                            <button
                                type="button"
                                className="nav-link dropdown-toggle hotel-cuenta"
                                aria-expanded={cuentaAbierta}
                                onClick={() =>
                                    setCuentaAbierta(!cuentaAbierta)
                                }
                            >
                                <i className="bi bi-person-circle me-1"></i>
                                Mi cuenta
                            </button>

                            <ul
                                data-bs-theme="light"
                                className={
                                    "dropdown-menu dropdown-menu-end" +
                                    (cuentaAbierta ? " show" : "")
                                }
                            >

                                <li>
                                    <span className="dropdown-header">
                                        {user?.nombre}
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

                    </ul>

                </div>

            </div>

        </nav>
    );
}