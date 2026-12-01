
import React, { useEffect, useState } from "react";

import Login from "./components/Login";
import Navbar from "./components/Navbar";
import NavbarAdmin from "./components/NavbarAdmin";

import { refresh } from "./services/api";
import { permitido, rolesRuta, inicioRol } from "./routes/permisos";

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

// Rutas de la aplicación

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
    "/rf10-reportes": Page12
};

// Rutas exclusivas del personal

const rutasAdmin = Object.keys(rolesRuta);

export default function App() {

    const [path, setPath] = useState(
        window.location.pathname
    );

    const [user, setUser] = useState(null);
    const [ready, setReady] = useState(false);

    // Recuperar la sesión al recargar la página

    useEffect(() => {

        refresh()
            .then(setUser)
            .finally(() => setReady(true));

    }, []);

    // Redirigir al trabajador después del login

    function signedIn(u) {

        setUser(u);

        const destino = inicioRol(u.rol);

        window.history.replaceState({}, "", destino);

        setPath(destino);
        window.scrollTo(0, 0);
    }

    // Controlar la navegación entre páginas

    useEffect(() => {

        function pop() {

            setPath(window.location.pathname);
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
                link.target === "_blank"
            ) {
                return;
            }

            const url = new URL(
                link.href,
                window.location.href
            );

            if (
                url.origin !== window.location.origin ||
                !(
                    Object.prototype.hasOwnProperty.call(
                        routes,
                        url.pathname
                    ) ||
                    url.pathname === "/login"
                )
            ) {
                return;
            }

            e.preventDefault();

            if (
                url.pathname + url.search !==
                window.location.pathname + window.location.search
            ) {

                window.history.pushState(
                    {},
                    "",
                    url.pathname + url.search
                );

                setPath(url.pathname);
                window.scrollTo(0, 0);
            }
        }

        window.addEventListener("popstate", pop);
        document.addEventListener("click", navigate);

        return () => {

            window.removeEventListener("popstate", pop);
            document.removeEventListener("click", navigate);
        };

    }, []);

    // Verificar la sesión antes de mostrar las páginas

    if (!ready) {

        return (
            <main className="container py-5">
                Verificando sesión...
            </main>
        );
    }

    // Identificar rutas protegidas

    const esAdmin = rutasAdmin.includes(path);

    // Mostrar login si el usuario intenta acceder
    // a una página protegida sin iniciar sesión

    if (path === "/login" || (esAdmin && !user)) {

        return (
            <>
                <Navbar user={user} />
                <Login onLogin={signedIn} />
            </>
        );
    }

    // Comprobar si la página existe

    if (!Object.prototype.hasOwnProperty.call(routes, path)) {

        return (
            <>
                <Navbar user={user} />

                <main className="container py-5">

                    <h1>Página no encontrada</h1>

                    <a href="/">
                        Volver al inicio
                    </a>

                </main>
            </>
        );
    }

    // Verificar permisos del trabajador

    if (!permitido(path, user?.rol)) {

        return (
            <>
                {user
                    ? <NavbarAdmin user={user} />
                    : <Navbar user={user} />
                }

                <main className="container py-5">

                    <p className="alert alert-warning">
                        No tienes permisos para acceder.
                    </p>

                    <a href={user ? inicioRol(user.rol) : "/"}>
                        Volver
                    </a>

                </main>
            </>
        );
    }

    // Seleccionar la página correspondiente

    const Page = routes[path];

    return (
        <>
            {esAdmin
                ? <NavbarAdmin user={user} />
                : <Navbar user={user} />
            }

            <Page key={path + window.location.search} />
        </>
    );
}
