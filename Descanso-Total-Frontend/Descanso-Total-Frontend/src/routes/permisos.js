export const rutasPublicas = [
    "/",
    "/nosotros",
    "/contacto",
    "/login",
    "/registro",
    "/rf01-disponibilidad"
];

export const rolesRuta = {
    "/mi-cuenta": ["CLIENTE", "ADMIN", "RECEPCION", "LIMPIEZA"],
    "/mis-reservas": ["CLIENTE"],
    "/rf02-registrar-reserva": ["CLIENTE", "RECEPCION", "ADMIN"],
    "/rf03-estado-de-reserva": ["CLIENTE", "RECEPCION", "ADMIN"],
    "/rf04-servicios-adicionales": ["CLIENTE", "RECEPCION", "ADMIN"],
    "/rf05-cancelar-reserva": ["CLIENTE", "RECEPCION", "ADMIN"],
    "/rf06-gestionar-reservas": ["RECEPCION", "ADMIN"],
    "/rf07-check-in": ["RECEPCION", "ADMIN"],
    "/rf08-gestionar-limpieza": ["LIMPIEZA", "RECEPCION", "ADMIN"],
    "/rf09-check-out-y-cobro": ["RECEPCION", "ADMIN"],
    "/rf10-reportes": ["ADMIN"],
    "/admin/usuarios": ["ADMIN"],
    "/admin/habitaciones": ["ADMIN"],
    "/admin/servicios": ["ADMIN"]
};

export function permitido(path, rol) {

    if (rutasPublicas.includes(path)) {
        return true;
    }

    return rolesRuta[path]?.includes(rol) ?? false;
}

export function esPersonal(rol) {

    return ["ADMIN", "RECEPCION", "LIMPIEZA"].includes(rol);
}

export function inicioRol(rol) {

    switch (rol) {

        case "ADMIN":
            return "/rf06-gestionar-reservas";

        case "RECEPCION":
            return "/rf06-gestionar-reservas";

        case "LIMPIEZA":
            return "/rf08-gestionar-limpieza";

        case "CLIENTE":
            return "/";

        default:
            return "/";
    }
}