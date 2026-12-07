package cl.duoc.descanso.service;

import cl.duoc.descanso.model.Servicio;
import cl.duoc.descanso.repository.ServicioRepository;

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
public class ServicioService {

    private final ServicioRepository servicios;
    private final EntityManager entityManager;

    public ServicioService(
            ServicioRepository servicios,
            EntityManager entityManager) {

        this.servicios = servicios;
        this.entityManager = entityManager;
    }

    public record ServicioDatos(
            String codigo,
            String nombre,
            long precio) {
    }

    @Transactional(readOnly = true)
    public List<Servicio> listar() {

        return servicios.findAll(
                Sort.by("codigo")
        );
    }

    @Transactional(readOnly = true)
    public Servicio obtener(String codigo) {

        return servicios.findByCodigo(normalizar(codigo))
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Servicio no encontrado"));
    }

    public Servicio crear(ServicioDatos datos) {

        validar(datos);

        String codigo = normalizar(datos.codigo());
        String nombre = datos.nombre().trim();

        if (servicios.existsByCodigo(codigo)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "El código de servicio ya existe");
        }

        if (servicios.existsByNombreIgnoreCase(nombre)) {

            throw error(
                    HttpStatus.CONFLICT,
                    "El nombre del servicio ya existe");
        }

        Servicio servicio = new Servicio();

        servicio.codigo = codigo;
        servicio.nombre = nombre;
        servicio.precio = datos.precio();

        entityManager.persist(servicio);
        entityManager.flush();

        return servicio;
    }

    public Servicio actualizar(
            String codigo,
            ServicioDatos datos) {

        validar(datos);

        Servicio servicio = bloquear(codigo);

        if (!servicio.codigo.equals(
                normalizar(datos.codigo()))) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "No se puede modificar el código");
        }

        if (!servicio.nombre.equals(datos.nombre().trim())) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "No se puede modificar el nombre");
        }

        servicio.precio = datos.precio();

        return servicios.save(servicio);
    }

    public void eliminar(String codigo) {

        Servicio servicio = bloquear(codigo);

        servicios.delete(servicio);
    }

    private Servicio bloquear(String codigo) {

        return servicios.bloquear(normalizar(codigo))
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Servicio no encontrado"));
    }

    private void validar(ServicioDatos datos) {

        if (datos == null
                || datos.codigo() == null
                || !normalizar(datos.codigo()).matches("SE[0-9]{3,}")
                || datos.nombre() == null
                || datos.nombre().trim().length() < 2
                || datos.nombre().trim().length() > 255
                || datos.precio() <= 0) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Datos de servicio inválidos");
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