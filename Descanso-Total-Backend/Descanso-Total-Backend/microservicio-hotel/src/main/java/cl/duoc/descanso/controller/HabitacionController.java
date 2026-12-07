package cl.duoc.descanso.controller;

import cl.duoc.descanso.model.Habitacion;
import cl.duoc.descanso.service.HabitacionService;

import java.util.List;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/habitaciones")
@SecurityRequirement(name = "bearerAuth")
public class HabitacionController {

    private final HabitacionService service;

    public HabitacionController(HabitacionService service) {

        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPCION')")
    public List<Habitacion> listar() {

        return service.listar();
    }

    @GetMapping("/{codigo}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPCION')")
    public Habitacion obtener(
            @PathVariable String codigo) {

        return service.obtener(codigo);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public Habitacion crear(
            @RequestBody HabitacionService.HabitacionDatos datos) {

        return service.crear(datos);
    }

    @PutMapping("/{codigo}")
    @PreAuthorize("hasRole('ADMIN')")
    public Habitacion actualizar(
            @PathVariable String codigo,
            @RequestBody HabitacionService.HabitacionDatos datos) {

        return service.actualizar(codigo, datos);
    }

    @DeleteMapping("/{codigo}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(
            @PathVariable String codigo) {

        service.eliminar(codigo);
    }
}