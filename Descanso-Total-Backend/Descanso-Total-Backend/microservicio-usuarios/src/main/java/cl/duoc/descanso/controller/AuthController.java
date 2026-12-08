package cl.duoc.descanso.controller;

import cl.duoc.descanso.service.AuthService;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService service;
    private final boolean secure;

    public AuthController(
            AuthService service,
            @Value("${app.cookie.secure}") boolean secure) {

        this.service = service;
        this.secure = secure;
    }

    public record Datos(
            String email,
            String nombre,
            String password,
            String apellido,
            String rut,
            String telefono) {
    }

    public record DatosPerfil(
            String nombre,
            String passwordActual,
            String passwordNueva,
            String apellido,
            String rut,
            String telefono) {
    }

    private ResponseCookie cookie(String value, long age) {

        return ResponseCookie.from("dt_refresh", value)
                .httpOnly(true)
                .secure(secure)
                .sameSite("Strict")
                .path("/api/v1/acceso")
                .maxAge(age)
                .build();
    }

    private ResponseEntity<?> response(AuthService.Sesion s) {

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.SET_COOKIE,
                        cookie(s.refresh(), 604800).toString()
                )
                .body(Map.of(
                        "token", s.token(),
                        "email", s.email(),
                        "nombre", s.nombre(),
                        "rol", s.rol()
                ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Datos d) {

        return response(
                service.login(d.email(), d.password())
        );
    }

    @PostMapping("/registro")
    @ResponseStatus(HttpStatus.CREATED)
    public void registro(@RequestBody Datos d) {

        service.registro(
                d.email(),
                d.nombre(),
                d.password(),
                d.apellido(),
                d.rut(),
                d.telefono()
        );
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(
            @CookieValue(name = "dt_refresh", required = false)
            String token) {

        return response(service.refresh(token));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(
            @CookieValue(name = "dt_refresh", required = false)
            String token) {

        service.logout(token);

        return ResponseEntity.noContent()
                .header(
                        HttpHeaders.SET_COOKIE,
                        cookie("", 0).toString()
                )
                .build();
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication a) {

        var perfil = service.obtenerPerfil(a.getName());

        return Map.of(
                "email", perfil.email(),
                "nombre", perfil.nombre(),
                "rol", perfil.rol(),
                "apellido", perfil.apellido(),
                "rut", perfil.rut(),
                "telefono", perfil.telefono(),
                "roles", a.getAuthorities()
        );
    }

    @PutMapping("/me")
    public ResponseEntity<AuthService.Perfil> actualizarPerfil(
            Authentication a,
            @RequestBody DatosPerfil d) {

        var perfil = service.actualizarPerfil(
                a.getName(),
                d.nombre(),
                d.passwordActual(),
                d.passwordNueva(),
                d.apellido(),
                d.rut(),
                d.telefono()
        );

        if (d.passwordNueva() != null
                && !d.passwordNueva().isEmpty()) {

            return ResponseEntity.ok()
                    .header(
                            HttpHeaders.SET_COOKIE,
                            cookie("", 0).toString()
                    )
                    .body(perfil);
        }

        return ResponseEntity.ok(perfil);
    }
}