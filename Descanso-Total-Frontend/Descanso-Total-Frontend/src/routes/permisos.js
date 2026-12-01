
// Rutas públicas del hotel

export const rutasPublicas = [
    "/",
    "/nosotros",
    "/contacto",
    "/login",
    "/rf01-disponibilidad",
    "/rf02-registrar-reserva",
    "/rf03-estado-de-reserva",
    "/rf04-servicios-adicionales",
    "/rf05-cancelar-reserva"
];

// Rutas protegidas según el rol del trabajador

export const rolesRuta = {
    "/rf06-gestionar-reservas": ["RECEPCION", "ADMIN"],
    "/rf07-check-in": ["RECEPCION", "ADMIN"],
    "/rf08-gestionar-limpieza": ["LIMPIEZA", "RECEPCION", "ADMIN"],
    "/rf09-check-out-y-cobro": ["RECEPCION", "ADMIN"],
    "/rf10-reportes": ["ADMIN"]
};

// Verificar si el usuario tiene permiso para acceder

export function permitido(path, rol) {

    if (rutasPublicas.includes(path)) {
        return true;
    }

    return rolesRuta[path]?.includes(rol) ?? false;
}

// Determinar la página inicial según el rol

export function inicioRol(rol) {

    switch (rol) {

        case "ADMIN":
            return "/rf06-gestionar-reservas";

        case "RECEPCION":
            return "/rf06-gestionar-reservas";

        case "LIMPIEZA":
            return "/rf08-gestionar-limpieza";

        default:
            return "/";
    }
}
