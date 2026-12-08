package cl.duoc.descanso.controller;

import cl.duoc.descanso.model.Novedad;
import cl.duoc.descanso.service.NovedadService;

import java.util.List;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/novedades")
@SecurityRequirement(name = "bearerAuth")
public class NovedadController {

    private final NovedadService service;

    public NovedadController(NovedadService service) {

        this.service = service;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPCION', 'LIMPIEZA')")
    public List<Novedad> listar(
            Authentication authentication) {

        return service.listar(authentication);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPCION', 'LIMPIEZA')")
    @ResponseStatus(HttpStatus.CREATED)
    public Novedad crear(
            @RequestBody NovedadService.NovedadDatos datos,
            Authentication authentication) {

        return service.crear(datos, authentication);
    }

    @PutMapping("/{id}/resolver")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPCION')")
    public Novedad resolver(
            @PathVariable Long id) {

        return service.resolver(id);
    }
}