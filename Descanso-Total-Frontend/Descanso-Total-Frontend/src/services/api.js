let session = null;
let refreshing = null;

export function usuario() {

    return session;
}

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

export async function login(email, password) {

    session = await auth("login", {
        email,
        password
    });

    return session;
}

export async function registro(
    nombre,
    email,
    password,
    apellido,
    rut,
    telefono
) {

    return auth("registro", {
        nombre,
        email,
        password,
        apellido,
        rut,
        telefono
    });
}

export async function logout() {

    try {

        await auth("logout");

    } finally {

        session = null;

        window.location.href = "/";
    }
}

async function solicitar(
    ruta,
    method = "GET",
    body,
    publica = false
) {

    const run = () => fetch(
        ruta,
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

    if (respuesta.status === 401 && !publica) {

        if (await refresh()) {

            respuesta = await run();

        } else {

            session = null;

            window.location.href = "/login";

            throw new Error("Sesión vencida");
        }
    }

    return decode(respuesta);
}

function esPublica(path, method) {

    const ruta = path.split("?")[0];

    return method === "GET" && [
        "/habitaciones/catalogo",
        "/habitaciones/disponibles"
    ].includes(ruta);
}

export function api(path, method = "GET", body) {

    method = method.toUpperCase();

    return solicitar(
        "/api/v1/servicios" + path,
        method,
        body,
        esPublica(path, method)
    );
}

export function personal(path = "", method = "GET", body) {

    return solicitar(
        "/api/v1/personal" + path,
        method.toUpperCase(),
        body
    );
}

export function perfil() {

    return solicitar(
        "/api/v1/acceso/me"
    );
}

export async function actualizarPerfil(datos) {

    const resultado = await solicitar(
        "/api/v1/acceso/me",
        "PUT",
        datos
    );

    if (datos.passwordNueva) {

        session = null;

        window.location.href = "/login";

    } else if (session) {

        session = {
            ...session,
            nombre: resultado.nombre
        };
    }

    return resultado;
}

export function detalle(codigo) {

    return api(
        "/reservas/" +
        encodeURIComponent(codigo.trim().toUpperCase())
    );
}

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