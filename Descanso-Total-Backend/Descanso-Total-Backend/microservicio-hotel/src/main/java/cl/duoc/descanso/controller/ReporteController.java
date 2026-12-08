package cl.duoc.descanso.controller;

import cl.duoc.descanso.service.ReporteService;

import java.util.Map;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reportes")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
public class ReporteController {

    private final ReporteService service;

    public ReporteController(ReporteService service) {

        this.service = service;
    }

    @GetMapping("/resumen")
    public Map<String, Object> resumen() {

        return service.resumen();
    }

    @GetMapping("/habitaciones")
    public Map<String, Object> habitaciones() {

        return service.reporteHabitaciones();
    }

    @GetMapping("/reservas")
    public Map<String, Object> reservas() {

        return service.reporteReservas();
    }

    @GetMapping("/finanzas")
    public Map<String, Object> finanzas() {

        return service.reporteFinanzas();
    }

    @GetMapping("/limpieza")
    public Map<String, Object> limpieza() {

        return service.reporteLimpieza();
    }

    @GetMapping("/novedades")
    public Map<String, Object> novedades() {

        return service.reporteNovedades();
    }
}