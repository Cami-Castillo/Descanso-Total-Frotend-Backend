package cl.duoc.descanso.service;

import cl.duoc.descanso.model.Habitacion;
import cl.duoc.descanso.model.Novedad;
import cl.duoc.descanso.repository.HabitacionRepository;
import cl.duoc.descanso.repository.NovedadRepository;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class NovedadService {

    private final NovedadRepository novedades;
    private final HabitacionRepository habitaciones;

    public NovedadService(
            NovedadRepository novedades,
            HabitacionRepository habitaciones) {

        this.novedades = novedades;
        this.habitaciones = habitaciones;
    }

    public record NovedadDatos(
            String habitacion,
            String descripcion) {
    }

    @Transactional(readOnly = true)
    public List<Novedad> listar(
            Authentication authentication) {

        if (esPersonalAdministrativo(authentication)) {

            return novedades.findAllByOrderByFechaDesc();
        }

        return novedades.findByResponsableOrderByFechaDesc(
                authentication.getName()
        );
    }

    public Novedad crear(
            NovedadDatos datos,
            Authentication authentication) {

        if (datos == null
                || datos.habitacion() == null
                || datos.habitacion().isBlank()
                || datos.descripcion() == null
                || datos.descripcion().trim().length() < 5
                || datos.descripcion().trim().length() > 500) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Datos de novedad inválidos");
        }

        String codigo = datos.habitacion()
                .trim()
                .toUpperCase(Locale.ROOT);

        Habitacion habitacion = habitaciones.bloquear(codigo)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Habitación no encontrada"));

        if (!esPersonalAdministrativo(authentication)
                && !authentication.getName().equals(
                        habitacion.persona)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Habitación no asignada");
        }

        Novedad novedad = new Novedad();

        novedad.habitacion = habitacion.codigo;
        novedad.responsable = authentication.getName();
        novedad.descripcion = datos.descripcion().trim();
        novedad.fecha = LocalDateTime.now(
                ZoneId.of("America/Santiago"));
        novedad.estado = "Pendiente";

        return novedades.save(novedad);
    }

    public Novedad resolver(Long id) {

        Novedad novedad = novedades.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Novedad no encontrada"));

        novedad.estado = "Resuelta";

        return novedades.save(novedad);
    }

    private boolean esPersonalAdministrativo(
            Authentication authentication) {

        return authentication.getAuthorities().stream()
                .anyMatch(autoridad ->
                        autoridad.getAuthority().equals("ROLE_ADMIN")
                        || autoridad.getAuthority().equals("ROLE_RECEPCION"));
    }
}