package cl.duoc.descanso.service;

import cl.duoc.descanso.model.Habitacion;
import cl.duoc.descanso.repository.HabitacionRepository;
import cl.duoc.descanso.repository.ReservaRepository;

import jakarta.persistence.EntityManager;

import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class HabitacionService {

    private final HabitacionRepository habitaciones;
    private final ReservaRepository reservas;
    private final EntityManager entityManager;

    public HabitacionService(
            HabitacionRepository habitaciones,
            ReservaRepository reservas,
            EntityManager entityManager) {

        this.habitaciones = habitaciones;
        this.reservas = reservas;
        this.entityManager = entityManager;
    }

    public record HabitacionDatos(
            String codigo,
            String clave,
            String nombre,
            int capacidad,
            long precio) {
    }

    @Transactional(readOnly = true)
    public List<Habitacion> listar() {

        return habitaciones.findAll(
                Sort.by("codigo")
        );
    }

    @Transactional(readOnly = true)
    public Habitacion obtener(String codigo) {

        return habitaciones.findById(normalizar(codigo))
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Habitación no encontrada"));
    }

    public Habitacion crear(HabitacionDatos datos) {

        validar(datos);

        String codigo = normalizar(datos.codigo());

        if (habitaciones.existsById(codigo)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "El código de habitación ya existe");
        }

        validarDuplicados(datos, codigo);

        Habitacion habitacion = new Habitacion();

        habitacion.codigo = codigo;
        habitacion.clave = datos.clave().trim();
        habitacion.nombre = datos.nombre().trim();
        habitacion.capacidad = datos.capacidad();
        habitacion.precio = datos.precio();
        habitacion.estado = "Disponible";
        habitacion.persona = "";
        habitacion.limpieza = "Completada";

        entityManager.persist(habitacion);
        entityManager.flush();

        return habitacion;
    }

    public Habitacion actualizar(
            String codigo,
            HabitacionDatos datos) {

        validar(datos);

        Habitacion habitacion = bloquear(codigo);

        if (!habitacion.codigo.equals(
                normalizar(datos.codigo()))) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "No se puede modificar el código");
        }

        validarDuplicados(datos, habitacion.codigo);

        boolean tieneReservas =
                reservas.existsByCuarto_Codigo(
                        habitacion.codigo
                );

        if (tieneReservas
                && (!habitacion.nombre.equals(datos.nombre().trim())
                || !habitacion.clave.equals(datos.clave().trim()))) {

            throw error(
                    HttpStatus.CONFLICT,
                    "No se puede cambiar el nombre o clave "
                    + "de una habitación con reservas");
        }

        boolean capacidadInsuficiente =
                reservas
                .existsByCuarto_CodigoAndEstadoInAndHuespedesGreaterThan(
                        habitacion.codigo,
                        List.of(
                                "Solicitada",
                                "Confirmada",
                                "Check-in"
                        ),
                        datos.capacidad()
                );

        if (capacidadInsuficiente) {

            throw error(
                    HttpStatus.CONFLICT,
                    "La capacidad es inferior a la de una reserva activa");
        }

        habitacion.clave = datos.clave().trim();
        habitacion.nombre = datos.nombre().trim();
        habitacion.capacidad = datos.capacidad();
        habitacion.precio = datos.precio();

        return habitaciones.save(habitacion);
    }

    public void eliminar(String codigo) {

        Habitacion habitacion = bloquear(codigo);

        if (!"Disponible".equals(habitacion.estado)
                || !"Completada".equals(habitacion.limpieza)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "La habitación no está disponible para eliminar");
        }

        if (reservas.existsByCuarto_Codigo(habitacion.codigo)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "La habitación tiene reservas registradas");
        }

        habitaciones.delete(habitacion);
    }

    private Habitacion bloquear(String codigo) {

        return habitaciones.bloquear(normalizar(codigo))
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Habitación no encontrada"));
    }

    private void validar(HabitacionDatos datos) {

        if (datos == null
                || datos.codigo() == null
                || !normalizar(datos.codigo()).matches("HAB[0-9]{3,}")
                || datos.clave() == null
                || datos.clave().isBlank()
                || datos.nombre() == null
                || datos.nombre().isBlank()
                || datos.capacidad() < 1
                || datos.precio() < 1) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Datos de habitación inválidos");
        }
    }

    private void validarDuplicados(
            HabitacionDatos datos,
            String codigo) {

        boolean duplicado = habitaciones.findAll().stream()
                .filter(habitacion ->
                        !habitacion.codigo.equals(codigo))
                .anyMatch(habitacion ->
                        habitacion.clave.equalsIgnoreCase(
                                datos.clave().trim())
                        || habitacion.nombre.equalsIgnoreCase(
                                datos.nombre().trim())
                        || habitacion.codigo.equalsIgnoreCase(
                                datos.clave().trim())
                        || habitacion.codigo.equalsIgnoreCase(
                                datos.nombre().trim())
                        || habitacion.clave.equalsIgnoreCase(codigo)
                        || habitacion.nombre.equalsIgnoreCase(codigo)
                        || habitacion.clave.equalsIgnoreCase(
                                datos.nombre().trim())
                        || habitacion.nombre.equalsIgnoreCase(
                                datos.clave().trim()));

        if (duplicado) {

            throw error(
                    HttpStatus.CONFLICT,
                    "La clave o nombre de habitación ya existe");
        }
    }

    private String normalizar(String codigo) {

        return codigo.trim().toUpperCase(Locale.ROOT);
    }

    private ResponseStatusException error(
            HttpStatus status,
            String mensaje) {

        return new ResponseStatusException(status, mensaje);
    }
}