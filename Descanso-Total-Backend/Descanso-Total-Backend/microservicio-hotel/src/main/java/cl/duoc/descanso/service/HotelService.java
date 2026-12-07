package cl.duoc.descanso.service;

import cl.duoc.descanso.model.DetalleServicio;
import cl.duoc.descanso.model.Habitacion;
import cl.duoc.descanso.model.Reserva;
import cl.duoc.descanso.repository.HabitacionRepository;
import cl.duoc.descanso.repository.ReservaRepository;
import cl.duoc.descanso.repository.ServicioRepository;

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
import java.util.Base64;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
@Transactional(isolation = Isolation.READ_COMMITTED)
public class HotelService {
    private final HabitacionRepository habitacionesRepo;
    private final ReservaRepository reservas;
    private final ServicioRepository catalogo;
    private final PasswordEncoder passwordEncoder;

    private final SecureRandom random = new SecureRandom();

    public HotelService(
            HabitacionRepository habitacionesRepo,
            ReservaRepository reservas,
            ServicioRepository catalogo,
            PasswordEncoder passwordEncoder) {
        this.habitacionesRepo = habitacionesRepo;
        this.reservas = reservas;
        this.catalogo = catalogo;
        this.passwordEncoder = passwordEncoder;
    }

    private static ResponseStatusException error(
            HttpStatus status, String msg) {
        return new ResponseStatusException(status, msg);
    }

    private static boolean rol(Authentication authentication, String rolBuscado) {
        if (authentication == null) {
            return false;
        }

        return authentication.getAuthorities().stream()
                .anyMatch(autoridad -> autoridad.getAuthority().equals("ROLE_" + rolBuscado));
    }

    private static boolean esPersonal(Authentication authentication) {
        return rol(authentication, "ADMIN") || rol(authentication, "RECEPCION");
    }

    private void exigirPersonal(Authentication authentication) {
        if (!esPersonal(authentication)) {
            throw error(HttpStatus.FORBIDDEN, "Sin permisos");
        }
    }

    private static LocalDate hoy() {
        return LocalDate.now(ZoneId.of("America/Santiago"));
    }

    private Habitacion buscarHabitacion(String nombre) {
        return habitacionesRepo.findAll().stream()
                .filter(habitacion ->
                habitacion.codigo.equals(nombre)
                || habitacion.nombre.equals(nombre)
                || habitacion.clave.equals(nombre))
                .findFirst()
                .orElseThrow(() -> error(
                HttpStatus.NOT_FOUND,
                "Habitación no encontrada"));
    }

    private Habitacion bloquearHabitacion(String nombre) {
        return habitacionesRepo.bloquear(buscarHabitacion(nombre).codigo)
                .orElseThrow();
    }

    private Reserva reservaAutorizada(String codigo, Authentication authentication) {
        return reservaAutorizada(codigo, authentication, false);
    }

    private Reserva reservaAutorizada(
            String codigo,
            Authentication authentication,
            boolean bloquear) {
        String codigoNormalizado =
        codigo.trim().toUpperCase(Locale.ROOT);

        Reserva reserva = (bloquear
                ? reservas.bloquear(codigoNormalizado)
                : reservas.findById(codigoNormalizado))
                .orElseThrow(() -> error(
                HttpStatus.NOT_FOUND,
                "Reserva no encontrada"));

        if (!esPersonal(authentication)) {
            throw error(
                    HttpStatus.NOT_FOUND,
                    "Reserva no encontrada");
        }

        return reserva;
    }

    public static boolean cruza(
            LocalDate entradaPrimera,
            LocalDate salidaPrimera,
            LocalDate entradaSegunda,
            LocalDate salidaSegunda) {
        return entradaPrimera.isBefore(salidaSegunda) && salidaPrimera.isAfter(entradaSegunda);
    }

    private boolean estaDisponible(
            Habitacion habitacion,
            LocalDate entrada,
            LocalDate salida,
            String ignorar) {
        return !habitacion.estado.equals("Ocupada")
                && !habitacion.estado.equals("En limpieza")
                && reservas.findAll().stream()
                .noneMatch(reserva ->
                reserva.cuarto.codigo.equals(habitacion.codigo)
                && !reserva.codigo.equals(ignorar)
                && !List.of("Cancelada", "Check-out")
                .contains(reserva.estado)
                && cruza(
                entrada,
                salida,
                reserva.entrada,
                reserva.salida));
    }

    private void validarFechas(
            LocalDate entrada,
            LocalDate salida,
            int personas) {
        if (entrada == null
                || salida == null
                || entrada.isBefore(hoy())
                || !salida.isAfter(entrada)
                || personas < 1) {
            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Fechas o cantidad de huéspedes inválidas");
        }
    }

    public record HabitacionPublica(
            String codigo,
            String clave,
            String nombre,
            int capacidad,
            long precio,
            String estado) {
    }

    private HabitacionPublica publica(Habitacion habitacion) {
        return new HabitacionPublica(
                habitacion.codigo,
                habitacion.clave,
                habitacion.nombre,
                habitacion.capacidad,
                habitacion.precio,
                habitacion.estado);
    }

    public List<HabitacionPublica> habitaciones() {
        return habitacionesRepo.findAll().stream()
                .map(this::publica)
                .toList();
    }

    public List<HabitacionPublica> disponibles(
            LocalDate entrada,
            LocalDate salida,
            int personas) {
        validarFechas(entrada, salida, personas);

        return habitacionesRepo.findAll().stream()
                .filter(habitacion ->
                habitacion.capacidad >= personas
                && estaDisponible(habitacion, entrada, salida, ""))
                .map(this::publica)
                .toList();
    }

    public List<Reserva> listar(Authentication authentication) {
        exigirPersonal(authentication);

        return reservas.findAll();
    }

    public Reserva buscar(
            String codigo,
            Authentication authentication) {
        return reservaAutorizada(codigo, authentication);
    }

    private void datos(Reserva reserva, Reserva datosReserva) {
        if (datosReserva.nombre == null
                || datosReserva.nombre.trim().length() < 2
                || datosReserva.apellido == null
                || datosReserva.apellido.trim().length() < 2
                || datosReserva.email == null
                || !datosReserva.email.matches(
                "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
                || datosReserva.telefono == null
                || !datosReserva.telefono.replaceAll("\\s", "")
                .matches("[0-9]{9}")
                || datosReserva.rut == null
                || !datosReserva.rut.matches("[0-9]{7,8}-[0-9kK]")) {
            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Datos de contacto inválidos");
        }

        reserva.nombre = datosReserva.nombre;
        reserva.apellido = datosReserva.apellido;
        reserva.email = datosReserva.email;
        reserva.telefono = datosReserva.telefono;
        reserva.rut = datosReserva.rut;
    }

    private void asignar(Reserva reserva, Reserva datosReserva) {
        validarFechas(datosReserva.entrada, datosReserva.salida, datosReserva.huespedes);

        Habitacion habitacion = bloquearHabitacion(datosReserva.habitacion);

        if (datosReserva.huespedes > habitacion.capacidad
                || !estaDisponible(habitacion, datosReserva.entrada, datosReserva.salida, reserva.codigo)) {
            throw error(
                    HttpStatus.CONFLICT,
                    "Habitación sin disponibilidad o capacidad");
        }

        reserva.cuarto = habitacion;
        reserva.habitacion = habitacion.nombre;
        reserva.entrada = datosReserva.entrada;
        reserva.salida = datosReserva.salida;
        reserva.huespedes = datosReserva.huespedes;
        reserva.precio = habitacion.precio;

        reserva.noches = ChronoUnit.DAYS.between(
                reserva.entrada, reserva.salida);

        reserva.total = reserva.noches * reserva.precio + reserva.totalServicios;
    }

    private String generarClaveAcceso() {
        byte[] bytes = new byte[16];

        random.nextBytes(bytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);
    }

    public record ReservaCreada(
            Reserva reserva,
            String clavePrivada) {
    }

    public ReservaCreada crear(
            Reserva datosReserva,
            Authentication authentication) {
        if (authentication != null && !esPersonal(authentication)) {
            throw error(
                    HttpStatus.FORBIDDEN,
                    "Sin permisos para crear reservas");
        }

        Reserva reserva = new Reserva();

        reserva.codigo = "DT-" + UUID.randomUUID()
                .toString()
                .substring(0, 12)
                .toUpperCase(Locale.ROOT);

        datos(reserva, datosReserva);

        reserva.propietario = null;

        String clave = generarClaveAcceso();

        reserva.claveAcceso = passwordEncoder.encode(clave);

        reserva.estado = "Solicitada";

        asignar(reserva, datosReserva);

        Reserva guardada = reservas.save(reserva);

        return new ReservaCreada(guardada, clave);
    }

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

        Reserva reserva = (bloquear
                ? reservas.bloquear(codigoNormalizado)
                : reservas.findById(codigoNormalizado))
                .orElseThrow(() -> error(
                HttpStatus.NOT_FOUND,
                "Código o clave incorrectos"));

        if (reserva.claveAcceso == null
                || !passwordEncoder.matches(
                clave, reserva.claveAcceso)) {
            throw error(
                    HttpStatus.NOT_FOUND,
                    "Código o clave incorrectos");
        }

        return reserva;
    }

    public Reserva consultarReserva(
            String codigo,
            String clave) {
        return verificarAcceso(codigo, clave, false);
    }
    public Reserva modificarReservaPrivada(
            String codigo,
            String clave,
            Reserva datos) {
        Reserva reserva = verificarAcceso(codigo, clave, true);

        bloquearHabitacion(reserva.habitacion);

        if (!List.of("Solicitada", "Confirmada")
                .contains(reserva.estado)) {
            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no editable");
        }

        asignar(reserva, datos);

        return reservas.save(reserva);
    }

    public Reserva cancelarReservaPrivada(
            String codigo,
            String clave) {
        Reserva reserva = verificarAcceso(codigo, clave, true);

        bloquearHabitacion(reserva.habitacion);

        if (!List.of("Solicitada", "Confirmada", "Cancelada")
                .contains(reserva.estado)) {
            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no cancelable");
        }

        reserva.estado = "Cancelada";

        return reservas.save(reserva);
    }
    public Reserva serviciosReservaPrivada(
            String codigo,
            String clave,
            List<DetalleServicio> items) {
        Reserva reserva = verificarAcceso(codigo, clave, true);
        bloquearHabitacion(reserva.habitacion);

        return aplicarServicios(reserva, items);
    }

    private Reserva aplicarServicios(Reserva reserva, List<DetalleServicio> items) {
        if (!List.of("Confirmada", "Check-in")
                .contains(reserva.estado)) {
            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no admite servicios");
        }

        if (items == null) {
            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Servicios inválidos");
        }

        Set<String> nombresUtilizados = new HashSet<>();

        reserva.servicios.clear();
        reserva.totalServicios = 0;

        for (DetalleServicio solicitud : items) {
            if (solicitud == null
                    || solicitud.nombre == null
                    || solicitud.cantidad < 1
                    || solicitud.cantidad > 1000
                    || !nombresUtilizados.add(solicitud.nombre)) {
                throw error(
                        HttpStatus.BAD_REQUEST,
                        "Cantidad o servicio inválido");
            }

            var servicio = catalogo.findById(solicitud.nombre)
                    .orElseThrow(() -> error(
                    HttpStatus.BAD_REQUEST,
                    "Servicio desconocido"));

            DetalleServicio item = new DetalleServicio();

            item.nombre = servicio.nombre;
            item.cantidad = solicitud.cantidad;
            item.precio = servicio.precio;
            item.subtotal = servicio.precio * solicitud.cantidad;

            reserva.servicios.add(item);

            reserva.totalServicios += item.subtotal;
        }

        reserva.total = reserva.noches * reserva.precio + reserva.totalServicios;

        return reservas.save(reserva);
    }

    public Reserva editar(
            String codigo,
            Reserva datosReserva,
            Authentication authentication) {
        Reserva reserva = reservaAutorizada(codigo, authentication, true);

        bloquearHabitacion(reserva.habitacion);

        if (!List.of("Solicitada", "Confirmada")
                .contains(reserva.estado)) {
            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no editable");
        }

        asignar(reserva, datosReserva);

        return reservas.save(reserva);
    }

    public Reserva cancelar(
            String codigo,
            Authentication authentication) {
        Reserva reserva = reservaAutorizada(codigo, authentication, true);

        bloquearHabitacion(reserva.habitacion);

        if (!List.of(
                "Solicitada",
                "Confirmada",
                "Cancelada").contains(reserva.estado)) {
            throw error(
                    HttpStatus.CONFLICT,
                    "Reserva no cancelable");
        }

        reserva.estado = "Cancelada";

        return reservas.save(reserva);
    }

    public Reserva servicios(
            String codigo,
            List<DetalleServicio> items,
            Authentication authentication) {
        Reserva reserva = reservaAutorizada(codigo, authentication, true);
        bloquearHabitacion(reserva.habitacion);

        return aplicarServicios(reserva, items);
    }

    public Reserva estado(
            String codigo,
            String accion,
            Authentication authentication) {
        exigirPersonal(authentication);

        Reserva reserva = reservaAutorizada(codigo, authentication, true);
        Habitacion habitacion = bloquearHabitacion(reserva.habitacion);

        switch (accion) {
            case "confirmar":

                if (!reserva.estado.equals("Solicitada")) {
                    throw error(
                            HttpStatus.CONFLICT,
                            "Debe estar solicitada");
                }

                reserva.estado = "Confirmada";

                break;

            case "check-in":

                if (!reserva.estado.equals("Confirmada")
                        || hoy().isBefore(reserva.entrada)
                        || !hoy().isBefore(reserva.salida)
                        || !habitacion.estado.equals("Disponible")
                        || !habitacion.limpieza.equals("Completada")) {
                    throw error(
                            HttpStatus.CONFLICT,
                            "Reserva no confirmada, fecha inválida"
                            + " o habitación no lista");
                }

                reserva.estado = "Check-in";
                habitacion.estado = "Ocupada";

                break;

            case "check-out":

                if (!reserva.estado.equals("Check-in")
                        || hoy().isBefore(reserva.salida)) {
                    throw error(
                            HttpStatus.CONFLICT,
                            "Check-in o fecha de salida inválidos");
                }

                reserva.estado = "Check-out";
                habitacion.estado = "En limpieza";
                habitacion.limpieza = "Pendiente";
                habitacion.persona = "";

                break;

            default:

                throw error(
                        HttpStatus.BAD_REQUEST,
                        "Acción desconocida");
        }

        habitacionesRepo.save(habitacion);

        return reservas.save(reserva);
    }

    public Map<String, Object> limpiezas(Authentication authentication) {
        if (!esPersonal(authentication) && !rol(authentication, "LIMPIEZA")) {
            throw error(
                    HttpStatus.FORBIDDEN,
                    "Sin permisos");
        }

        Map<String, Object> resultado = new LinkedHashMap<>();

        for (Habitacion habitacion : habitacionesRepo.findAll()) {
            if (esPersonal(authentication) || authentication.getName().equals(habitacion.persona)) {
                resultado.put(
                        habitacion.codigo,
                        Map.of(
                        "persona", habitacion.persona,
                        "estado", habitacion.limpieza));
            }
        }

        return resultado;
    }

    public Map<String, Object> limpieza(
            String codigo,
            String persona,
            String estado,
            Authentication authentication) {
        if (!esPersonal(authentication) && !rol(authentication, "LIMPIEZA")) {
            throw error(
                    HttpStatus.FORBIDDEN,
                    "Sin permisos");
        }

        Habitacion habitacion = bloquearHabitacion(codigo);

        if (habitacion.estado.equals("Ocupada")) {
            throw error(
                    HttpStatus.CONFLICT,
                    "Habitación ocupada");
        }

        if ("En limpieza".equals(estado)) {
            exigirPersonal(authentication);

            if (persona == null || persona.isBlank()) {
                throw error(
                        HttpStatus.BAD_REQUEST,
                        "Persona requerida");
            }

            habitacion.persona = persona;
            habitacion.limpieza = estado;
            habitacion.estado = "En limpieza";
        } else if ("Completada".equals(estado)) {
            if (!habitacion.limpieza.equals("En limpieza")) {
                throw error(
                        HttpStatus.CONFLICT,
                        "Limpieza no asignada");
            }

            if (rol(authentication, "LIMPIEZA")
                    && !authentication.getName().equals(habitacion.persona)) {
                throw error(
                        HttpStatus.FORBIDDEN,
                        "Asignación de otra persona");
            }

            habitacion.limpieza = estado;
            habitacion.estado = "Disponible";
        } else {
            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Estado inválido");
        }

        habitacionesRepo.save(habitacion);

        return limpiezas(authentication);
    }

    public List<Reserva> reportes(Authentication authentication) {
        if (!rol(authentication, "ADMIN")) {
            throw error(
                    HttpStatus.FORBIDDEN,
                    "Sin permisos");
        }

        return reservas.findAll();
    }

    public List<Map<String, String>> alertas(Authentication authentication) {
        exigirPersonal(authentication);

        return reservas.findAll().stream()
                .filter(reserva ->
                reserva.estado.equals("Confirmada")
                && !reserva.entrada.isAfter(hoy())
                && !reserva.cuarto.estado.equals("Disponible"))
                .map(reserva -> Map.of(
                "codigo", reserva.codigo,
                "mensaje", reserva.habitacion
                + " no está lista para check-in"))
                .toList();
    }
}
