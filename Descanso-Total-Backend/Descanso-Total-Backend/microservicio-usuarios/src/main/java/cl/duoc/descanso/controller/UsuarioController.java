package cl.duoc.descanso.controller;

import cl.duoc.descanso.service.UsuarioService;
import cl.duoc.descanso.service.UsuarioService.UsuarioDatos;
import cl.duoc.descanso.service.UsuarioService.UsuarioRespuesta;

import java.util.List;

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
@RequestMapping("/api/v1/usuarios")
@PreAuthorize("hasRole('ADMIN')")
public class UsuarioController {

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @GetMapping
    public List<UsuarioRespuesta> listar() {
        return service.listar();
    }
    @GetMapping("/limpieza")
    @PreAuthorize("hasAnyRole('ADMIN', 'RECEPCION')")
    public List<UsuarioRespuesta> listarPersonalLimpieza() {

        return service.listarPersonalLimpieza();
    }

    @GetMapping("/{email}")
    public UsuarioRespuesta obtener(@PathVariable String email) {
        return service.obtener(email);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioRespuesta crear(@RequestBody UsuarioDatos datos) {
        return service.crear(datos);
    }

    @PutMapping("/{email}")
    public UsuarioRespuesta actualizar(
            @PathVariable String email,
            @RequestBody UsuarioDatos datos) {

        return service.actualizar(email, datos);
    }

    @DeleteMapping("/{email}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable String email) {
        service.eliminar(email);
    }
}