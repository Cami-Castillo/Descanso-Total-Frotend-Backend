import React, { useEffect, useState } from "react";

import Login from "./components/Login";
import Navbar from "./components/Navbar";
import NavbarAdmin from "./components/NavbarAdmin";

import { refresh, usuario } from "./services/api";

import {
    permitido,
    rolesRuta,
    inicioRol,
    esPersonal
} from "./routes/permisos";

import Page0 from "./pages/Page0";
import Page1 from "./pages/Page1";
import Page2 from "./pages/Page2";
import Page3 from "./pages/Page3";
import Page4 from "./pages/Page4";
import Page5 from "./pages/Page5";
import Page6 from "./pages/Page6";
import Page7 from "./pages/Page7";
import Page8 from "./pages/Page8";
import Page9 from "./pages/Page9";
import Page10 from "./pages/Page10";
import Page11 from "./pages/Page11";
import Page12 from "./pages/Page12";
import Page13 from "./pages/Page13";
import Page14 from "./pages/Page14";
import Page15 from "./pages/Page15";
import Page16 from "./pages/Page16";
import Page17 from "./pages/Page17";
import Page18 from "./pages/Page18";

const routes = {
    "/contacto": Page0,
    "/": Page1,
    "/nosotros": Page2,
    "/rf01-disponibilidad": Page3,
    "/rf02-registrar-reserva": Page4,
    "/rf03-estado-de-reserva": Page5,
    "/rf04-servicios-adicionales": Page6,
    "/rf05-cancelar-reserva": Page7,
    "/rf06-gestionar-reservas": Page8,
    "/rf07-check-in": Page9,
    "/rf08-gestionar-limpieza": Page10,
    "/rf09-check-out-y-cobro": Page11,
    "/rf10-reportes": Page12,
    "/registro": Page13,
    "/mi-cuenta": Page14,
    "/mis-reservas": Page15,
    "/admin/usuarios": Page16,
    "/admin/habitaciones": Page17, 
    "/admin/servicios": Page18
};

const rutasProtegidas = Object.keys(rolesRuta);

export default function App() {

    const [ubicacion, setUbicacion] = useState(
        window.location.pathname + window.location.search
    );

    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);

    const path = ubicacion.split("?")[0];

    useEffect(() => {

        refresh()
            .then(setUser)
            .finally(() => setReady(true));

    }, []);

    function irA(destino, reemplazar = false) {

        if (reemplazar) {

            window.history.replaceState({}, "", destino);

        } else {

            window.history.pushState({}, "", destino);
        }

        setUbicacion(destino);
        window.scrollTo(0, 0);
    }

    function signedIn(u) {

        setUser(u);

        let destino = inicioRol(u.rol);

        if (
            rutasProtegidas.includes(path) &&
            permitido(path, u.rol)
        ) {

            destino = ubicacion;
        }

        irA(destino, true);
    }

    function perfilActualizado() {

        setUser(usuario());
    }

    useEffect(() => {

        function pop() {

            setUbicacion(
                window.location.pathname +
                window.location.search
            );
        }

        function navigate(e) {

            const link = e.target.closest("a[href]");

            if (
                !link ||
                e.defaultPrevented ||
                e.ctrlKey ||
                e.metaKey ||
                e.shiftKey ||
                e.altKey ||
                e.button !== 0 ||
                link.target === "_blank" ||
                link.hasAttribute("download")
            ) {

                return;
            }

            const url = new URL(
                link.href,
                window.location.href
            );

            if (url.origin !== window.location.origin) {

                return;
            }

            const conocida =
                Object.prototype.hasOwnProperty.call(
                    routes,
                    url.pathname
                ) ||
                rutasProtegidas.includes(url.pathname) ||
                url.pathname === "/login";

            if (!conocida || url.hash) {

                return;
            }

            e.preventDefault();

            const destino = url.pathname + url.search;

            if (
                destino !==
                window.location.pathname +
                window.location.search
            ) {

                irA(destino);
            }
        }

        window.addEventListener("popstate", pop);
        document.addEventListener("click", navigate);

        return () => {

            window.removeEventListener("popstate", pop);
            document.removeEventListener("click", navigate);
        };

    }, []);

    if (!ready) {

        return (
            <main className="container py-5">
                Verificando sesión...
            </main>
        );
    }

    const protegida = rutasProtegidas.includes(path);

    const menuAdmin =
        esPersonal(user?.rol) && protegida;

    const Menu = menuAdmin
        ? NavbarAdmin
        : Navbar;

    if (path === "/login" || (protegida && !user)) {

        return (
            <>
                <Navbar user={user} />
                <Login onLogin={signedIn} />
            </>
        );
    }

    if (!permitido(path, user?.rol) && protegida) {

        return (
            <>
                <Menu user={user} />

                <main className="container py-5">

                    <div className="alert alert-warning" role="alert">
                        No tienes permisos para acceder.
                    </div>

                    <a
                        className="btn btn-primary"
                        href={user ? inicioRol(user.rol) : "/"}
                    >
                        Volver
                    </a>

                </main>
            </>
        );
    }

    if (
        !Object.prototype.hasOwnProperty.call(
            routes,
            path
        )
    ) {

        return (
            <>
                <Menu user={user} />

                <main className="container py-5">

                    <h1>Página no encontrada</h1>

                    <a href="/">
                        Volver al inicio
                    </a>

                </main>
            </>
        );
    }

    const Page = routes[path];

    return (
        <>
            <Menu user={user} />

            <Page
                key={ubicacion}
                user={user}
                onPerfilActualizado={perfilActualizado}
            />
        </>
    );
}