package cl.duoc.descanso.service;

import cl.duoc.descanso.model.Costo;
import cl.duoc.descanso.repository.CostoRepository;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class CostoService {

    private final CostoRepository costos;

    private static final List<String> CATEGORIAS = List.of(
            "Personal",
            "Electricidad",
            "Agua",
            "Gas",
            "Mantenimiento",
            "Insumos de limpieza",
            "Alimentación",
            "Proveedores",
            "Tecnología",
            "Otros"
    );

    public CostoService(CostoRepository costos) {

        this.costos = costos;
    }

    public record CostoDatos(
            String categoria,
            String descripcion,
            long monto,
            LocalDate fecha) {
    }

    @Transactional(readOnly = true)
    public List<String> categorias() {

        return CATEGORIAS;
    }

    @Transactional(readOnly = true)
    public List<Costo> listar(
            LocalDate desde,
            LocalDate hasta) {

        if (desde == null && hasta == null) {

            return costos.findAllByOrderByFechaDescIdDesc();
        }

        if (desde == null
                || hasta == null
                || hasta.isBefore(desde)) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "El período seleccionado no es válido");
        }

        return costos
                .findByFechaBetweenOrderByFechaDescIdDesc(
                        desde, hasta);
    }

    @Transactional(readOnly = true)
    public Costo obtener(Long id) {

        return costos.findById(id)
                .orElseThrow(() -> error(
                        HttpStatus.NOT_FOUND,
                        "Costo no encontrado"));
    }

    public Costo crear(
            CostoDatos datos,
            Authentication authentication) {

        validar(datos);

        Costo costo = new Costo();

        asignarDatos(costo, datos);

        costo.responsable = authentication.getName();

        return costos.save(costo);
    }

    public Costo actualizar(
            Long id,
            CostoDatos datos) {

        validar(datos);

        Costo costo = obtener(id);

        asignarDatos(costo, datos);

        return costos.save(costo);
    }

    public void eliminar(Long id) {

        Costo costo = obtener(id);

        costos.delete(costo);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> resumen(
            LocalDate desde,
            LocalDate hasta) {

        List<Costo> lista = listar(desde, hasta);

        long total = lista.stream()
                .mapToLong(costo -> costo.monto)
                .sum();

        Map<String, Long> porCategoria =
                new LinkedHashMap<>();

        for (String categoria : CATEGORIAS) {

            long monto = lista.stream()
                    .filter(costo ->
                            categoria.equals(costo.categoria))
                    .mapToLong(costo -> costo.monto)
                    .sum();

            porCategoria.put(categoria, monto);
        }

        Map<String, Object> resultado =
                new LinkedHashMap<>();

        resultado.put("totalCostos", total);
        resultado.put("cantidadRegistros", lista.size());
        resultado.put("porCategoria", porCategoria);

        return resultado;
    }

    private void asignarDatos(
            Costo costo,
            CostoDatos datos) {

        costo.categoria = datos.categoria().trim();
        costo.descripcion = datos.descripcion().trim();
        costo.monto = datos.monto();
        costo.fecha = datos.fecha();
    }

    private void validar(CostoDatos datos) {

        LocalDate hoy = LocalDate.now(
                ZoneId.of("America/Santiago"));

        if (datos == null
                || datos.categoria() == null
                || !CATEGORIAS.contains(
                        datos.categoria().trim())
                || datos.descripcion() == null
                || datos.descripcion().trim().length() < 5
                || datos.descripcion().trim().length() > 500
                || datos.monto() <= 0
                || datos.fecha() == null
                || datos.fecha().isAfter(hoy)) {

            throw error(
                    HttpStatus.BAD_REQUEST,
                    "Datos de costo inválidos");
        }
    }

    private ResponseStatusException error(
            HttpStatus status,
            String mensaje) {

        return new ResponseStatusException(
                status, mensaje);
    }
}