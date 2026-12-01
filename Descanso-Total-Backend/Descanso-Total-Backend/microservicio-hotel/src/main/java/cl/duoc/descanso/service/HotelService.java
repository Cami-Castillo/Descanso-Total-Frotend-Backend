
package cl.duoc.descanso.service;

import cl.duoc.descanso.model.*;
import cl.duoc.descanso.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@Transactional(isolation = Isolation.READ_COMMITTED)
public class HotelService {

    private final HabitacionRepository rooms;
    private final ReservaRepository reservas;
    private final ServicioRepository catalogo;
    private final PasswordEncoder passwordEncoder;

    private final SecureRandom random = new SecureRandom();

    public HotelService(
            HabitacionRepository rooms,
            ReservaRepository reservas,
            ServicioRepository catalogo,
            PasswordEncoder passwordEncoder) {

        this.rooms = rooms;
        this.reservas = reservas;
        this.catalogo = catalogo;
        this.passwordEncoder = passwordEncoder;
    }

    // Manejo de errores

    private static ResponseStatusException error(
            HttpStatus status, String msg) {

        return new ResponseStatusException(status, msg);
    }

    // Validación de roles

    private static boolean rol(Authentication a, String r) {

        if (a == null) {
            return false;
        }

        return a.getAuthorities().stream()
                .anyMatch(x -> x.getAuthority().equals("ROLE_" + r));
    }

    private static boolean staff(Authentication a) {
        return rol(a, "ADMIN") || rol(a, "RECEPCION");
    }

    private static boolean guest(Authentication a) {
        return rol(a, "HUESPED");
    }

   private void allowed(Authentication a) {

    if (!staff(a)) {

        throw error(
                HttpStatus.FORBIDDEN,
                "Sin permisos");
    }
}

    private void staffOnly(Authentication a) {

        if (!staff(a)) {
            throw error(HttpStatus.FORBIDDEN, "Sin permisos");
        }
    }

    // Obtener la fecha actual de Chile

    private static LocalDate hoy() {
        return LocalDate.now(ZoneId.of("America/Santiago"));
    }

    // Buscar habitación por código, nombre o clave

    private Habitacion room(String nombre) {

        return rooms.findAll().stream()
                .filter(h ->
                        h.codigo.equals(nombre)
                        || h.nombre.equals(nombre)
                        || h.clave.equals(nombre))
                .findFirst()
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Habitación no encontrada"));
    }

    // Bloquear habitación durante una operación

    private Habitacion lock(String nombre) {

        return rooms.bloquear(room(nombre).codigo)
                .orElseThrow();
    }

    // Buscar reserva verificando permisos

    private Reserva owned(String codigo, Authentication a) {

        return owned(codigo, a, false);
    }

    private Reserva owned(
            String codigo,
            Authentication a,
            boolean bloquear) {

        String codigoNormalizado =
                codigo.trim().toUpperCase(Locale.ROOT);

        Reserva r = (bloquear
                ? reservas.bloquear(codigoNormalizado)
                : reservas.findById(codigoNormalizado))
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Reserva no encontrada"));

        if (!staff(a)) {

            throw error(
                    HttpStatus.NOT_FOUND,
                    "Reserva no encontrada");
        }

        return r;
    }

    // Comprobar si dos reservas coinciden en sus fechas

    public static boolean cruza(
            LocalDate a,
            LocalDate b,
            LocalDate c,
            LocalDate d) {

        return a.isBefore(d) && b.isAfter(c);
    }

    // Verificar disponibilidad de una habitación

    private boolean libre(
            Habitacion h,
            LocalDate entrada,
            LocalDate salida,
            String ignorar) {

        return !h.estado.equals("Ocupada")
                && !h.estado.equals("En limpieza")
                && reservas.findAll().stream()
                .noneMatch(r ->
                        r.cuarto.codigo.equals(h.codigo)
                        && !r.codigo.equals(ignorar)
                        && !List.of("Cancelada", "Check-out")
                                .contains(r.estado)
                        && cruza(
                                entrada,
                                salida,
                                r.entrada,
                                r.salida));
    }

    // Validar fechas y cantidad de huéspedes

    private void fechas(
            LocalDate e,
            LocalDate s,
            int personas) {

        if (e == null
                || s == null
                || e.isBefore(hoy())
                || !s.isAfter(e)
                || personas < 1) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Fechas o cantidad de huéspedes inválidas");
        }
    }

    // Información pública de las habitaciones

    public record HabitacionPublica(
            String codigo,
            String clave,
            String nombre,
            int capacidad,
            long precio,
            String estado) {
    }

    private HabitacionPublica publica(Habitacion h) {

        return new HabitacionPublica(
                h.codigo,
                h.clave,
                h.nombre,
                h.capacidad,
                h.precio,
                h.estado);
    }

    // Listar catálogo de habitaciones

    public List<HabitacionPublica> habitaciones() {

        return rooms.findAll().stream()
                .map(this::publica)
                .toList();
    }

    // Consultar habitaciones disponibles

    public List<HabitacionPublica> disponibles(
            LocalDate e,
            LocalDate s,
            int personas) {

        fechas(e, s, personas);

        return rooms.findAll().stream()
                .filter(h ->
                        h.capacidad >= personas
                        && libre(h, e, s, ""))
                .map(this::publica)
                .toList();
    }

    // Listar reservas según el usuario autenticado

    public List<Reserva> listar(Authentication a) {

        staffOnly(a);

        return reservas.findAll();
    }

    // Buscar reserva por código

    public Reserva buscar(
            String codigo,
            Authentication a) {

        return owned(codigo, a);
    }

    // Validar datos personales de la reserva

    private void datos(Reserva r, Reserva d) {

        if (d.nombre == null
                || d.nombre.trim().length() < 2
                || d.apellido == null
                || d.apellido.trim().length() < 2
                || d.email == null
                || !d.email.matches(
                        "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
                || d.telefono == null
                || !d.telefono.replaceAll("\\s", "")
                        .matches("[0-9]{9}")
                || d.rut == null
                || !d.rut.matches("[0-9]{7,8}-[0-9kK]")) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Datos de contacto inválidos");
        }

        r.nombre = d.nombre;
        r.apellido = d.apellido;
        r.email = d.email;
        r.telefono = d.telefono;
        r.rut = d.rut;
    }

    // Asignar habitación y calcular precio de estadía

    private void asignar(Reserva r, Reserva d) {

        fechas(d.entrada, d.salida, d.huespedes);

        Habitacion h = lock(d.habitacion);

        if (d.huespedes > h.capacidad
                || !libre(h, d.entrada, d.salida, r.codigo)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "Habitación sin disponibilidad o capacidad");
        }

        r.cuarto = h;
        r.habitacion = h.nombre;
        r.entrada = d.entrada;
        r.salida = d.salida;
        r.huespedes = d.huespedes;
        r.precio = h.precio;

        r.noches = ChronoUnit.DAYS.between(
                r.entrada, r.salida);

        r.total = r.noches * r.precio + r.totalServicios;
    }

    // Generar clave privada de acceso a la reserva

    private String generarClaveAcceso() {

        byte[] bytes = new byte[16];

        random.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    // Respuesta entregada al crear una reserva

    public record ReservaCreada(
            Reserva reserva,
            String clavePrivada) {
    }

    // Crear una reserva

    public ReservaCreada crear(
            Reserva d,
            Authentication a) {

        if (a != null && !staff(a)) {

            throw error(
                    HttpStatus.FORBIDDEN,
                    "Sin permisos para crear reservas");
        }

        Reserva r = new Reserva();

        r.codigo = "DT-" + UUID.randomUUID()
                .toString()
                .substring(0, 12)
                .toUpperCase(Locale.ROOT);

        datos(r, d);

        r.propietario = null;

        // Generar la clave y almacenar su hash

        String clave = generarClaveAcceso();

        r.claveAcceso = passwordEncoder.encode(clave);

        r.estado = "Solicitada";

        asignar(r, d);

        Reserva guardada = reservas.save(r);

        return new ReservaCreada(guardada, clave);
    }

    // Verificar código y clave privada de la reserva

    private Reserva verificarAcceso(
            String codigo,
            String clave,
            boolean bloquear) {

        if (codigo == null
                || codigo.isBlank()
                || clave == null
                || !clave.matches("[A-Za-z0-9_-]{22}")) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Código o clave inválidos");
        }

        String codigoNormalizado =
                codigo.trim().toUpperCase(Locale.ROOT);

        Reserva r = (bloquear
                ? reservas.bloquear(codigoNormalizado)
                : reservas.findById(codigoNormalizado))
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Código o clave incorrectos"));

        if (r.claveAcceso == null
                || !passwordEncoder.matches(
                        clave, r.claveAcceso)) {

            throw error(
                    HttpStatus.NOT_FOUND,
                    "Código o clave incorrectos");
        }

        return r;
    }

    // Consultar reserva sin iniciar sesión

    public Reserva consultarReserva(
            String codigo,
            String clave) {

        return verificarAcceso(codigo, clave, false);
    }
        public Reserva modificarReservaPrivada(
            String codigo,
            String clave,
            Reserva datos) {

        Reserva r = verificarAcceso(codigo, clave, true);

        lock(r.habitacion);

        if (!List.of("Solicitada", "Confirmada")
                .contains(r.estado)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no editable");
        }

        asignar(r, datos);

        return reservas.save(r);
    }

    public Reserva cancelarReservaPrivada(
        String codigo,
        String clave) {

    Reserva r = verificarAcceso(codigo, clave, true);

    lock(r.habitacion);

    if (!List.of("Solicitada", "Confirmada", "Cancelada")
            .contains(r.estado)) {

        throw error(
                HttpStatus.CONFLICT,
                "Reserva no cancelable");
    }

    r.estado = "Cancelada";

    return reservas.save(r);
}   
    public Reserva serviciosReservaPrivada(
        String codigo,
        String clave,
        List<DetalleServicio> items) {

    Reserva r = verificarAcceso(codigo, clave, true);

    lock(r.habitacion);

    if (!List.of("Confirmada", "Check-in")
            .contains(r.estado)) {

        throw error(
                HttpStatus.CONFLICT,
                "Reserva no admite servicios");
    }

    if (items == null) {

        throw error(
                HttpStatus.BAD_REQUEST,
                "Servicios inválidos");
    }

    Set<String> seen = new HashSet<>();

    r.servicios.clear();
    r.totalServicios = 0;

    for (DetalleServicio i : items) {

        if (i == null
                || i.nombre == null
                || i.cantidad < 1
                || i.cantidad > 1000
                || !seen.add(i.nombre)) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Cantidad o servicio inválido");
        }

        var s = catalogo.findById(i.nombre)
                .orElseThrow(() -> error(
                        HttpStatus.BAD_REQUEST,
                        "Servicio desconocido"));

        DetalleServicio item = new DetalleServicio();

        item.nombre = s.nombre;
        item.cantidad = i.cantidad;
        item.precio = s.precio;
        item.subtotal = s.precio * i.cantidad;

        r.servicios.add(item);

        r.totalServicios += item.subtotal;
    }

    r.total = r.noches * r.precio + r.totalServicios;

    return reservas.save(r);
}

    // Modificar una reserva

    public Reserva editar(
            String c,
            Reserva d,
            Authentication a) {

        Reserva r = owned(c, a, true);

        lock(r.habitacion);

        if (!List.of("Solicitada", "Confirmada")
                .contains(r.estado)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no editable");
        }

        asignar(r, d);

        return reservas.save(r);
    }

    // Cancelar una reserva

    public Reserva cancelar(
            String c,
            Authentication a) {

        Reserva r = owned(c, a, true);

        lock(r.habitacion);

        if (!List.of(
                "Solicitada",
                "Confirmada",
                "Cancelada").contains(r.estado)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no cancelable");
        }

        r.estado = "Cancelada";

        return reservas.save(r);
    }

    // Registrar servicios adicionales

    public Reserva servicios(
            String c,
            List<DetalleServicio> items,
            Authentication a) {

        Reserva r = owned(c, a, true);

        lock(r.habitacion);

        if (!List.of("Confirmada", "Check-in")
                .contains(r.estado)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no admite servicios");
        }

        Set<String> seen = new HashSet<>();

        r.servicios.clear();
        r.totalServicios = 0;

        for (DetalleServicio i : items) {

            if (i.cantidad < 1
                    || i.cantidad > 1000
                    || !seen.add(i.nombre)) {

                throw error(
                        HttpStatus.BAD_REQUEST,
                        "Cantidad o servicio duplicado");
            }

            var s = catalogo.findById(i.nombre)
                    .orElseThrow(() -> error(
                            HttpStatus.BAD_REQUEST,
                            "Servicio desconocido"));

            DetalleServicio item = new DetalleServicio();

            item.nombre = s.nombre;
            item.cantidad = i.cantidad;
            item.precio = s.precio;
            item.subtotal = s.precio * i.cantidad;

            r.servicios.add(item);

            r.totalServicios += item.subtotal;
        }

        r.total = r.noches * r.precio + r.totalServicios;

        return reservas.save(r);
    }

    // Confirmar reserva, realizar check-in o check-out

    public Reserva estado(
            String c,
            String accion,
            Authentication a) {

        staffOnly(a);

        Reserva r = owned(c, a, true);
        Habitacion h = lock(r.habitacion);

        switch (accion) {

            case "confirmar":

                if (!r.estado.equals("Solicitada")) {

                    throw error(
                            HttpStatus.CONFLICT,
                            "Debe estar solicitada");
                }

                r.estado = "Confirmada";

                break;

            case "check-in":

                if (!r.estado.equals("Confirmada")
                        || hoy().isBefore(r.entrada)
                        || !hoy().isBefore(r.salida)
                        || !h.estado.equals("Disponible")
                        || !h.limpieza.equals("Completada")) {

                    throw error(
                            HttpStatus.CONFLICT,
                            "Reserva no confirmada, fecha inválida"
                            + " o habitación no lista");
                }

                r.estado = "Check-in";
                h.estado = "Ocupada";

                break;

            case "check-out":

                if (!r.estado.equals("Check-in")
                        || hoy().isBefore(r.salida)) {

                    throw error(
                            HttpStatus.CONFLICT,
                            "Check-in o fecha de salida inválidos");
                }

                r.estado = "Check-out";
                h.estado = "En limpieza";
                h.limpieza = "Pendiente";
                h.persona = "";

                break;

            default:

                throw error(
                        HttpStatus.BAD_REQUEST,
                        "Acción desconocida");
        }

        rooms.save(h);

        return reservas.save(r);
    }

    // Consultar asignaciones de limpieza

    public Map<String, Object> limpiezas(Authentication a) {

        if (!staff(a) && !rol(a, "LIMPIEZA")) {

            throw error(
                    HttpStatus.FORBIDDEN,
                    "Sin permisos");
        }

        Map<String, Object> result = new LinkedHashMap<>();

        for (Habitacion h : rooms.findAll()) {

            if (staff(a) || a.getName().equals(h.persona)) {

                result.put(
                        h.codigo,
                        Map.of(
                                "persona", h.persona,
                                "estado", h.limpieza));
            }
        }

        return result;
    }

    // Asignar o completar limpieza

    public Map<String, Object> limpieza(
            String codigo,
            String persona,
            String estado,
            Authentication a) {

        if (!staff(a) && !rol(a, "LIMPIEZA")) {

            throw error(
                    HttpStatus.FORBIDDEN,
                    "Sin permisos");
        }

        Habitacion h = lock(codigo);

        if (h.estado.equals("Ocupada")) {

            throw error(
                    HttpStatus.CONFLICT,
                    "Habitación ocupada");
        }

        if ("En limpieza".equals(estado)) {

            staffOnly(a);

            if (persona == null || persona.isBlank()) {

                throw error(
                        HttpStatus.BAD_REQUEST,
                        "Persona requerida");
            }

            h.persona = persona;
            h.limpieza = estado;
            h.estado = "En limpieza";

        } else if ("Completada".equals(estado)) {

            if (!h.limpieza.equals("En limpieza")) {

                throw error(
                        HttpStatus.CONFLICT,
                        "Limpieza no asignada");
            }

            if (rol(a, "LIMPIEZA")
                    && !a.getName().equals(h.persona)) {

                throw error(
                        HttpStatus.FORBIDDEN,
                        "Asignación de otra persona");
            }

            h.limpieza = estado;
            h.estado = "Disponible";

        } else {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Estado inválido");
        }

        rooms.save(h);

        return limpiezas(a);
    }

    // Consultar reportes administrativos

    public List<Reserva> reportes(Authentication a) {

        if (!rol(a, "ADMIN")) {

            throw error(
                    HttpStatus.FORBIDDEN,
                    "Sin permisos");
        }

        return reservas.findAll();
    }

    // Alertas de habitaciones que no están listas

    public List<Map<String, String>> alertas(Authentication a) {

        staffOnly(a);

        return reservas.findAll().stream()
                .filter(r ->
                        r.estado.equals("Confirmada")
                        && !r.entrada.isAfter(hoy())
                        && !r.cuarto.estado.equals("Disponible"))
                .map(r -> Map.of(
                        "codigo", r.codigo,
                        "mensaje", r.habitacion
                                + " no está lista para check-in"))
                .toList();
    }
}
