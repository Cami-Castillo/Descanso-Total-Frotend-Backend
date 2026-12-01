
package cl.duoc.descanso.controller;

import cl.duoc.descanso.model.Reserva;
import cl.duoc.descanso.model.DetalleServicio;
import cl.duoc.descanso.service.HotelService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.format.annotation.DateTimeFormat;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@SecurityRequirement(name = "bearerAuth")
public class HotelController {

    private final HotelService service;

    public HotelController(HotelService service) {
        this.service = service;
    }

    // Consultar catálogo de habitaciones

    @GetMapping("/habitaciones/catalogo")
    public List<HotelService.HabitacionPublica> catalogo() {

        return service.habitaciones();
    }

    // Consultar habitaciones disponibles

    @GetMapping("/habitaciones/disponibles")
    public List<HotelService.HabitacionPublica> disponibles(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate entrada,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate salida,

            @RequestParam int personas) {

        return service.disponibles(entrada, salida, personas);
    }

    // Listar reservas

    @GetMapping("/reservas")
    public List<Reserva> listar(Authentication a) {

        return service.listar(a);
    }

    // Buscar reserva por código

    @GetMapping("/reservas/{codigo}")
    public Reserva buscar(
            @PathVariable String codigo,
            Authentication a) {

        return service.buscar(codigo, a);
    }

    // Registrar una nueva reserva

    @PostMapping("/reservas")
    @ResponseStatus(HttpStatus.CREATED)
    public HotelService.ReservaCreada crear(
            @RequestBody Reserva d,
            Authentication a) {

        return service.crear(d, a);
    }

    // Datos necesarios para consultar una reserva

    public record AccesoReserva(
            String codigo,
            String clave) {
    }

    // Consultar una reserva sin iniciar sesión

    @PostMapping("/reservas/consulta")
    public Reserva consultarReserva(
            @RequestBody AccesoReserva datos) {

        return service.consultarReserva(
                datos.codigo(),
                datos.clave());
    }
    // Datos necesarios para modificar una reserva

public record ModificacionReserva(
        String codigo,
        String clave,
        Reserva reserva) {
}

// Modificar reserva sin iniciar sesión

@PostMapping("/reservas/modificar")
public Reserva modificarReservaPrivada(
        @RequestBody ModificacionReserva datos) {

    return service.modificarReservaPrivada(
            datos.codigo(),
            datos.clave(),
            datos.reserva());
}

// Cancelar reserva sin iniciar sesión

@PostMapping("/reservas/cancelar")
public Reserva cancelarReservaPrivada(
        @RequestBody AccesoReserva datos) {

    return service.cancelarReservaPrivada(
            datos.codigo(),
            datos.clave());
}

// Datos necesarios para agregar servicios

public record ServiciosReserva(
        String codigo,
        String clave,
        List<DetalleServicio> servicios) {
}

// Agregar servicios sin iniciar sesión

@PostMapping("/reservas/servicios")
public Reserva serviciosReservaPrivada(
        @RequestBody ServiciosReserva datos) {

    return service.serviciosReservaPrivada(
            datos.codigo(),
            datos.clave(),
            datos.servicios());
}

    // Modificar una reserva

    @PutMapping("/reservas/{codigo}")
    public Reserva editar(
            @PathVariable String codigo,
            @RequestBody Reserva d,
            Authentication a) {

        return service.editar(codigo, d, a);
    }

    // Cancelar una reserva

    @DeleteMapping("/reservas/{codigo}")
    public Reserva cancelar(
            @PathVariable String codigo,
            Authentication a) {

        return service.cancelar(codigo, a);
    }

    // Agregar servicios adicionales

    @PutMapping("/reservas/{codigo}/servicios")
    public Reserva servicios(
            @PathVariable String codigo,
            @RequestBody List<DetalleServicio> d,
            Authentication a) {

        return service.servicios(codigo, d, a);
    }

    // Actualizar estado de una reserva

    @PutMapping("/reservas/{codigo}/estado/{accion}")
    public Reserva estado(
            @PathVariable String codigo,
            @PathVariable String accion,
            Authentication a) {

        return service.estado(codigo, accion, a);
    }

    // Consultar estado de limpieza

    @GetMapping("/limpieza")
    public Map<String, Object> limpieza(Authentication a) {

        return service.limpiezas(a);
    }

    // Datos de una asignación de limpieza

    public record Limpieza(
            String persona,
            String estado) {
    }

    // Actualizar limpieza de una habitación

    @PutMapping("/limpieza/{codigo}")
    public Map<String, Object> limpiar(
            @PathVariable String codigo,
            @RequestBody Limpieza d,
            Authentication a) {

        return service.limpieza(
                codigo,
                d.persona(),
                d.estado(),
                a);
    }

    // Consultar reportes administrativos

    @GetMapping("/reportes")
    public List<Reserva> reportes(Authentication a) {

        return service.reportes(a);
    }

    // Consultar alertas de habitaciones

    @GetMapping("/alertas")
    public List<Map<String, String>> alertas(Authentication a) {

        return service.alertas(a);
    }
}
