package cl.duoc.descanso.service;

import cl.duoc.descanso.model.Usuario;
import cl.duoc.descanso.repository.UsuarioRepository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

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

    public record Sesion(
            String token,
            String email,
            String nombre,
            String rol,
            String refresh) {
    }

    public record Perfil(
            String email,
            String nombre,
            String rol) {
    }

    private boolean tieneAcceso(Usuario u) {

        return u.rol != null &&
                List.of("ADMIN", "RECEPCION", "LIMPIEZA", "CLIENTE")
                        .contains(u.rol);
    }

    private static String hash(String s) {

        try {
            return HexFormat.of().formatHex(
                    MessageDigest.getInstance("SHA-256")
                            .digest(s.getBytes(StandardCharsets.UTF_8))
            );

        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private ResponseStatusException denied() {

        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Credenciales o sesión inválidas"
        );
    }

    private Usuario obtenerUsuario(String email) {

        if (email == null) {
            throw denied();
        }

        var u = repo.findById(
                email.trim().toLowerCase(Locale.ROOT)
        ).orElseThrow(this::denied);

        if (!tieneAcceso(u)) {
            throw denied();
        }

        return u;
    }

    @Transactional
    public Sesion login(String email, String password) {

        if (email == null || password == null) {
            throw denied();
        }

        var u = obtenerUsuario(email);

        if (!encoder.matches(password, u.passwordHash)) {
            throw denied();
        }

        return issue(u);
    }

    @Transactional
    public void registro(
            String email,
            String nombre,
            String password) {

        if (email == null || email.isBlank()
                || nombre == null || nombre.isBlank()
                || password == null || password.length() < 8
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Los datos ingresados no son válidos"
            );
        }

        email = email.trim().toLowerCase(Locale.ROOT);
        nombre = nombre.trim();

        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
                || email.length() > 254
                || nombre.length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Correo electrónico o nombre no válido"
            );
        }

        if (repo.existsById(email)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El correo electrónico ya está registrado"
            );
        }

        crear(email, nombre, password, "CLIENTE");
    }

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

    @Transactional(readOnly = true)
    public Perfil obtenerPerfil(String email) {

        var u = obtenerUsuario(email);

        return new Perfil(
                u.email,
                u.nombre,
                u.rol
        );
    }

    @Transactional
    public Perfil actualizarPerfil(
            String email,
            String nombre,
            String passwordActual,
            String passwordNueva) {

        var u = obtenerUsuario(email);

        if (nombre == null || nombre.isBlank()
                || nombre.trim().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El nombre ingresado no es válido"
            );
        }

        if (passwordNueva != null && !passwordNueva.isEmpty()) {

            if (passwordActual == null
                    || !encoder.matches(passwordActual, u.passwordHash)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La contraseña actual es incorrecta"
                );
            }

            if (passwordNueva.isBlank()
                    || passwordNueva.length() < 8
                    || passwordNueva.getBytes(StandardCharsets.UTF_8).length > 72) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La nueva contraseña no es válida"
                );
            }

            u.passwordHash = encoder.encode(passwordNueva);
            u.refreshHash = null;
            u.refreshExpira = null;
        }

        u.nombre = nombre.trim();

        repo.save(u);

        return new Perfil(
                u.email,
                u.nombre,
                u.rol
        );
    }

    @Transactional
    public Sesion refresh(String token) {

        if (token == null) {
            throw denied();
        }

        var u = repo.findByRefreshHash(hash(token))
                .orElseThrow(this::denied);

        if (!tieneAcceso(u)
                || u.refreshExpira == null
                || u.refreshExpira.isBefore(Instant.now())) {

            throw denied();
        }

        return issue(u);
    }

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
                        JwsHeader.with(MacAlgorithm.HS256).build(),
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
                refresh
        );
    }
}