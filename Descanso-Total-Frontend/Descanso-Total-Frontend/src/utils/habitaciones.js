export function categoriaHabitacion(nombre) {

    return String(nombre || "")
        .replace(/[\s_-]*\d+$/, "")
        .trim() || "Habitación";
}

export function agruparHabitaciones(habitaciones) {

    const grupos = new Map();

    habitaciones.forEach(habitacion => {

        const categoria = categoriaHabitacion(habitacion.nombre);

        const clave = [
            categoria,
            habitacion.capacidad,
            habitacion.precio
        ].join("|");

        if (!grupos.has(clave)) {

            grupos.set(clave, {
                id: clave,
                categoria: categoria,
                capacidad: habitacion.capacidad,
                precio: habitacion.precio,
                habitaciones: []
            });
        }

        grupos.get(clave).habitaciones.push(habitacion);

    });

    return Array.from(grupos.values()).sort(
        (a, b) => a.precio - b.precio
    );
}

export function imagenHabitacion(categoria) {

    const nombre = categoria.toLowerCase();

    if (nombre.includes("presidencial")) {
        return "/images/suite-presidencial.webp";
    }

    if (nombre.includes("ejecutiva")) {
        return "/images/suite-ejecutiva.webp";
    }

    if (nombre.includes("superior")) {
        return "/images/habitacion-superior.webp";
    }

    if (nombre.includes("doble")) {
        return "/images/habitacion-doble.webp";
    }

    if (nombre.includes("simple")) {
        return "/images/habitacion-simple.webp";
    }

    return "/images/portada.webp";
}

export function descripcionHabitacion(categoria) {

    const nombre = categoria.toLowerCase();

    if (nombre.includes("presidencial")) {
        return "Una experiencia exclusiva de elegancia y descanso.";
    }

    if (nombre.includes("ejecutiva")) {
        return "Espacios amplios para disfrutar de una estadía especial.";
    }

    if (nombre.includes("superior")) {
        return "Mayor amplitud y comodidad para tu descanso.";
    }

    if (nombre.includes("doble")) {
        return "Comodidad y tranquilidad para disfrutar en compañía.";
    }

    if (nombre.includes("simple")) {
        return "Un espacio acogedor para tu descanso individual.";
    }

    return "Disfruta de una estadía cómoda en Hotel Descanso Total.";
}