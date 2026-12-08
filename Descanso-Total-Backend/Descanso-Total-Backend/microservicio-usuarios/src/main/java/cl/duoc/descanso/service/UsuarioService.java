package cl.duoc.descanso.service;

import cl.duoc.descanso.model.Usuario;
import cl.duoc.descanso.repository.UsuarioRepository;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UsuarioService {

    private final UsuarioRepository repo;
    private final PasswordEncoder encoder;

    public UsuarioService(
            UsuarioRepository repo,
            PasswordEncoder encoder) {

        this.repo = repo;
        this.encoder = encoder;
    }

    public record UsuarioRespuesta(
            String email,
            String nombre,
            String rol) {
    }

    public record UsuarioDatos(
            String email,
            String nombre,
            String password,
            String rol) {
    }

    private UsuarioRespuesta convertir(Usuario u) {

        return new UsuarioRespuesta(
                u.email,
                u.nombre,
                u.rol
        );
    }

    private String normalizarEmail(String email) {

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El correo es obligatorio"
            );
        }

        return email.trim().toLowerCase(Locale.ROOT);
    }

    private Usuario buscarUsuario(String email) {

        return repo.findById(normalizarEmail(email))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado"
                ));
    }

    private void validarNombre(String nombre) {

        if (nombre == null || nombre.isBlank()
                || nombre.trim().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Nombre no válido"
            );
        }
    }

    private void validarRol(String rol) {

        if (rol == null || !List.of(
                "ADMIN",
                "RECEPCION",
                "LIMPIEZA",
                "CLIENTE"
        ).contains(rol)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rol no válido"
            );
        }
    }

    private void validarPassword(String password) {

        if (password == null || password.length() < 8
                || password.getBytes(StandardCharsets.UTF_8).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Contraseña no válida"
            );
        }
    }

    @Transactional(readOnly = true)
    public List<UsuarioRespuesta> listar() {

        return repo.findAll()
                .stream()
                .map(this::convertir)
                .toList();
    }
    @Transactional(readOnly = true)
    public List<UsuarioRespuesta> listarPersonalLimpieza() {

        return repo.findAll()
                .stream()
                .filter(usuario ->
                        "LIMPIEZA".equals(usuario.rol))
                .map(this::convertir)
                .toList();
    }

    @Transactional(readOnly = true)
    public UsuarioRespuesta obtener(String email) {

        return convertir(buscarUsuario(email));
    }

    @Transactional
    public UsuarioRespuesta crear(UsuarioDatos datos) {

        String email = normalizarEmail(datos.email());

        validarNombre(datos.nombre());
        validarRol(datos.rol());
        validarPassword(datos.password());

        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")
                || email.length() > 254) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Correo electrónico no válido"
            );
        }

        if (repo.existsById(email)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "El usuario ya existe"
            );
        }

        Usuario u = new Usuario();

        u.email = email;
        u.nombre = datos.nombre().trim();
        u.rol = datos.rol();
        u.passwordHash = encoder.encode(datos.password());

        return convertir(repo.save(u));
    }

    @Transactional
    public UsuarioRespuesta actualizar(
            String email,
            UsuarioDatos datos) {

        Usuario u = buscarUsuario(email);

        validarNombre(datos.nombre());
        validarRol(datos.rol());

        if (!u.rol.equals(datos.rol())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se permite modificar el rol de un usuario existente"
            );
        }

        u.nombre = datos.nombre().trim();

        if (datos.password() != null
                && !datos.password().isEmpty()) {

            validarPassword(datos.password());

            u.passwordHash = encoder.encode(datos.password());
            u.refreshHash = null;
            u.refreshExpira = null;
        }

        return convertir(repo.save(u));
    }

    @Transactional
    public void eliminar(String email) {

        Usuario u = buscarUsuario(email);

        if ("ADMIN".equals(u.rol) || "CLIENTE".equals(u.rol)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "No se permite eliminar este tipo de usuario"
            );
        }

        repo.delete(u);
    }
}