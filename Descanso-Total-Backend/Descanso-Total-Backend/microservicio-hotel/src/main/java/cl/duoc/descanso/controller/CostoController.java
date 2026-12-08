package cl.duoc.descanso.controller;

import cl.duoc.descanso.model.Costo;
import cl.duoc.descanso.service.CostoService;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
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
@RequestMapping("/api/v1/costos")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('ADMIN')")
public class CostoController {

    private final CostoService service;

    public CostoController(CostoService service) {

        this.service = service;
    }

    @GetMapping
    public List<Costo> listar(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate desde,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate hasta) {

        return service.listar(desde, hasta);
    }

    @GetMapping("/{id}")
    public Costo obtener(
            @PathVariable Long id) {

        return service.obtener(id);
    }

    @GetMapping("/categorias")
    public List<String> categorias() {

        return service.categorias();
    }

    @GetMapping("/resumen")
    public Map<String, Object> resumen(

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate desde,

            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate hasta) {

        return service.resumen(desde, hasta);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Costo crear(
            @RequestBody CostoService.CostoDatos datos,
            Authentication authentication) {

        return service.crear(datos, authentication);
    }

    @PutMapping("/{id}")
    public Costo actualizar(
            @PathVariable Long id,
            @RequestBody CostoService.CostoDatos datos) {

        return service.actualizar(id, datos);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(
            @PathVariable Long id) {

        service.eliminar(id);
    }
}