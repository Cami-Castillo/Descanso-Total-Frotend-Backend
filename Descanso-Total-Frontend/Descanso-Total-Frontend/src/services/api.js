
let session = null;
let refreshing = null;

// Obtener el usuario de la sesión actual

export function usuario() {
    return session;
}

// Procesar la respuesta del backend

async function decode(r) {

    if (!r.ok) {

        let datos = {};

        try {
            datos = await r.json();
        } catch {
            datos = {};
        }

        throw new Error(
            datos.message ||
            datos.detail ||
            `Error HTTP ${r.status}`
        );
    }

    const body = await r.text();

    return body ? JSON.parse(body) : null;
}

// Comunicación con el microservicio de usuarios

async function auth(path, body) {

    const respuesta = await fetch(
        "/api/v1/acceso/" + path,
        {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(body || {})
        }
    );

    return decode(respuesta);
}

// Renovar la sesión

export async function refresh() {

    if (!refreshing) {

        refreshing = auth("refresh")
            .then(datos => {
                session = datos;
                return session;
            })
            .catch(() => {
                session = null;
                return null;
            })
            .finally(() => {
                refreshing = null;
            });
    }

    return refreshing;
}

// Iniciar sesión

export async function login(email, password) {

    session = await auth("login", {
        email,
        password
    });

    return session;
}

// Cerrar sesión

export async function logout() {

    try {
        await auth("logout");
    } finally {
        session = null;
        window.location.href = "/";
    }
}

// Identificar solicitudes públicas

function esPublica(path, method) {

    const ruta = path.split("?")[0];

    if (method === "GET") {

        return [
            "/habitaciones/catalogo",
            "/habitaciones/disponibles"
        ].includes(ruta);
    }

    if (method === "POST") {

        return [
            "/reservas",
            "/reservas/consulta",
            "/reservas/modificar",
            "/reservas/servicios",
            "/reservas/cancelar"
        ].includes(ruta);
    }

    return false;
}

// Comunicación con el microservicio hotelero

export async function api(path, method = "GET", body) {

    const publica = esPublica(path, method);

    const run = () => fetch(
        "/api/v1/servicios" + path,
        {
            method,
            credentials: "same-origin",

            headers: {
                "Content-Type": "application/json",

                ...(!publica && session
                    ? {
                        Authorization:
                            "Bearer " + session.token
                    }
                    : {})
            },

            ...(body === undefined
                ? {}
                : {
                    body: JSON.stringify(body)
                })
        }
    );

    let respuesta = await run();

    if (respuesta.status === 401 && session && !publica) {

        if (await refresh()) {

            respuesta = await run();

        } else {

            window.location.reload();

            throw new Error("Sesión vencida");
        }
    }

    return decode(respuesta);
}

// Buscar una reserva desde el panel del personal

export function detalle(codigo) {

    return api(
        "/reservas/" +
        encodeURIComponent(codigo.trim().toUpperCase())
    );
}

// Consultar habitaciones disponibles

export function disponibilidad(entrada, salida, personas) {

    const parametros = new URLSearchParams({
        entrada,
        salida,
        personas
    });

    return api(
        "/habitaciones/disponibles?" + parametros
    );
}
