
package cl.duoc.descanso.service;

import cl.duoc.descanso.model.Usuario;
import cl.duoc.descanso.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.*;
import java.util.*;
import java.security.*;
import java.nio.charset.StandardCharsets;

@Service
public class AuthService {

    private final UsuarioRepository repo;
    private final PasswordEncoder encoder;
    private final JwtEncoder jwt;

    public AuthService(
            UsuarioRepository repo,
            PasswordEncoder encoder,
            JwtEncoder jwt) {

        this.repo = repo;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    // Datos de la sesión

    public record Sesion(
            String token,
            String email,
            String nombre,
            String rol,
            String refresh) {
    }

    // Verificar si el usuario pertenece al personal

    private boolean esPersonal(Usuario u) {

        return u.rol != null &&
                List.of(
                        "ADMIN",
                        "RECEPCION",
                        "LIMPIEZA"
                ).contains(u.rol);
    }

    // Generar hash del token de renovación

    private static String hash(String s) {

        try {

            return HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256")
                            .digest(s.getBytes(
                                    StandardCharsets.UTF_8)));

        } catch (NoSuchAlgorithmException e) {

            throw new IllegalStateException(e);
        }
    }

    // Error de autenticación

    private ResponseStatusException denied() {

        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Credenciales o sesión inválidas");
    }

    // Iniciar sesión

    @Transactional
    public Sesion login(String email, String password) {

        if (email == null || password == null) {

            throw denied();
        }

        var u = repo.findById(
                        email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(this::denied);

        if (!esPersonal(u)
                || !encoder.matches(password, u.passwordHash)) {

            throw denied();
        }

        return issue(u);
    }

    // Registro público deshabilitado

    @Transactional
    public void registro(
            String email,
            String nombre,
            String password) {

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "El registro público está deshabilitado");
    }

    // Crear usuarios internos del hotel

    public void crear(
            String email,
            String nombre,
            String password,
            String rol) {

        var u = new Usuario();

        u.email = email;
        u.nombre = nombre;
        u.rol = rol;
        u.passwordHash = encoder.encode(password);

        repo.save(u);
    }

    // Renovar la sesión del trabajador

    @Transactional
    public Sesion refresh(String token) {

        if (token == null) {

            throw denied();
        }

        var u = repo.findByRefreshHash(hash(token))
                .orElseThrow(this::denied);

        if (!esPersonal(u)
                || u.refreshExpira == null
                || u.refreshExpira.isBefore(Instant.now())) {

            throw denied();
        }

        return issue(u);
    }

    // Cerrar sesión

    @Transactional
    public void logout(String token) {

        if (token != null) {

            repo.findByRefreshHash(hash(token))
                    .ifPresent(u -> {

                        u.refreshHash = null;
                        u.refreshExpira = null;

                        repo.save(u);
                    });
        }
    }

    // Generar token JWT y token de renovación

    private Sesion issue(Usuario u) {

        var now = Instant.now();

        var claims = JwtClaimsSet.builder()
                .issuer("descanso-total")
                .subject(u.email)
                .issuedAt(now)
                .expiresAt(now.plusSeconds(900))
                .claim("roles", List.of(u.rol))
                .build();

        String access = jwt.encode(
                JwtEncoderParameters.from(
                        JwsHeader.with(MacAlgorithm.HS256)
                                .build(),
                        claims
                )
        ).getTokenValue();

        byte[] bytes = new byte[32];

        new SecureRandom().nextBytes(bytes);

        String refresh = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        u.refreshHash = hash(refresh);

        u.refreshExpira = now.plus(Duration.ofDays(7));

        repo.save(u);

        return new Sesion(
                access,
                u.email,
                u.nombre,
                u.rol,
                refresh);
    }
}
