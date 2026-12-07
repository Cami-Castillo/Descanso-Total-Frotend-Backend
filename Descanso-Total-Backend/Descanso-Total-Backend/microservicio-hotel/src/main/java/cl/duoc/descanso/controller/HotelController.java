package cl.duoc.descanso.controller;

import cl.duoc.descanso.model.Reserva;
import cl.duoc.descanso.model.DetalleServicio;
import cl.duoc.descanso.service.HotelService;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@SecurityRequirement(name = "bearerAuth")
public class HotelController {

    private final HotelService service;

    public HotelController(HotelService service) {

        this.service = service;
    }

    public record AccesoReserva(
            String codigo,
            String clave) {
    }

    public record ModificacionReserva(
            String codigo,
            String clave,
            Reserva reserva) {
    }

    public record ServiciosReserva(
            String codigo,
            String clave,
            List<DetalleServicio> servicios) {
    }

    public record Limpieza(
            String persona,
            String estado) {
    }

    @GetMapping("/habitaciones/catalogo")
    public List<HotelService.HabitacionPublica> catalogo() {

        return service.habitaciones();
    }

    @GetMapping("/habitaciones/disponibles")
    public List<HotelService.HabitacionPublica> disponibles(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate entrada,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate salida,

            @RequestParam int personas) {

        return service.disponibles(
                entrada,
                salida,
                personas
        );
    }

    @GetMapping("/reservas")
    public List<Reserva> listar(
            Authentication authentication) {

        return service.listar(authentication);
    }

    @GetMapping("/reservas/{codigo}")
    public Reserva buscar(
            @PathVariable String codigo,
            Authentication authentication) {

        return service.buscar(
                codigo,
                authentication
        );
    }

    @PostMapping("/reservas")
    @ResponseStatus(HttpStatus.CREATED)
    public HotelService.ReservaCreada crear(
            @RequestBody Reserva datos,
            Authentication authentication) {

        return service.crear(
                datos,
                authentication
        );
    }

    @PutMapping("/reservas/{codigo}")
    public Reserva editar(
            @PathVariable String codigo,
            @RequestBody Reserva datos,
            Authentication authentication) {

        return service.editar(
                codigo,
                datos,
                authentication
        );
    }

    @DeleteMapping("/reservas/{codigo}")
    public Reserva cancelar(
            @PathVariable String codigo,
            Authentication authentication) {

        return service.cancelar(
                codigo,
                authentication
        );
    }

    @PutMapping("/reservas/{codigo}/servicios")
    public Reserva servicios(
            @PathVariable String codigo,
            @RequestBody List<DetalleServicio> datos,
            Authentication authentication) {

        return service.servicios(
                codigo,
                datos,
                authentication
        );
    }

    @PutMapping("/reservas/{codigo}/estado/{accion}")
    public Reserva estado(
            @PathVariable String codigo,
            @PathVariable String accion,
            Authentication authentication) {

        return service.estado(
                codigo,
                accion,
                authentication
        );
    }

    @PostMapping("/reservas/consulta")
    public Reserva consultarReserva(
            @RequestBody AccesoReserva datos) {

        return service.consultarReserva(
                datos.codigo(),
                datos.clave()
        );
    }

    @PostMapping("/reservas/modificar")
    public Reserva modificarReservaPrivada(
            @RequestBody ModificacionReserva datos) {

        return service.modificarReservaPrivada(
                datos.codigo(),
                datos.clave(),
                datos.reserva()
        );
    }

    @PostMapping("/reservas/cancelar")
    public Reserva cancelarReservaPrivada(
            @RequestBody AccesoReserva datos) {

        return service.cancelarReservaPrivada(
                datos.codigo(),
                datos.clave()
        );
    }

    @PostMapping("/reservas/servicios")
    public Reserva serviciosReservaPrivada(
            @RequestBody ServiciosReserva datos) {

        return service.serviciosReservaPrivada(
                datos.codigo(),
                datos.clave(),
                datos.servicios()
        );
    }

    @GetMapping("/limpieza")
    public Map<String, Object> limpieza(
            Authentication authentication) {

        return service.limpiezas(authentication);
    }

    @PutMapping("/limpieza/{codigo}")
    public Map<String, Object> limpiar(
            @PathVariable String codigo,
            @RequestBody Limpieza datos,
            Authentication authentication) {

        return service.limpieza(
                codigo,
                datos.persona(),
                datos.estado(),
                authentication
        );
    }

    @GetMapping("/reportes")
    public List<Reserva> reportes(
            Authentication authentication) {

        return service.reportes(authentication);
    }

    @GetMapping("/alertas")
    public List<Map<String, String>> alertas(
            Authentication authentication) {

        return service.alertas(authentication);
    }
}