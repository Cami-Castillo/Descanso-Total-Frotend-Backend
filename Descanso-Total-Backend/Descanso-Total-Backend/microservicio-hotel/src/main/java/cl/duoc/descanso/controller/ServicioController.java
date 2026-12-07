package cl.duoc.descanso.controller;

import cl.duoc.descanso.model.Servicio;
import cl.duoc.descanso.service.ServicioService;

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
@RequestMapping("/api/v1/servicios")
@SecurityRequirement(name = "bearerAuth")
public class ServicioController {

    private final ServicioService service;

    public ServicioController(ServicioService service) {

        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPCION', 'CLIENTE')")
    public List<Servicio> listar() {

        return service.listar();
    }

    @GetMapping("/{codigo}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPCION', 'CLIENTE')")
    public Servicio obtener(
            @PathVariable String codigo) {

        return service.obtener(codigo);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.CREATED)
    public Servicio crear(
            @RequestBody ServicioService.ServicioDatos datos) {

        return service.crear(datos);
    }

    @PutMapping("/{codigo}")
    @PreAuthorize("hasRole('ADMIN')")
    public Servicio actualizar(
            @PathVariable String codigo,
            @RequestBody ServicioService.ServicioDatos datos) {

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