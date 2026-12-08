package cl.duoc.descanso;
import cl.duoc.descanso.model.Usuario;
import cl.duoc.descanso.repository.UsuarioRepository;
import cl.duoc.descanso.service.AuthService;
import cl.duoc.descanso.service.UsuarioService;
import cl.duoc.descanso.service.UsuarioService.UsuarioDatos;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.web.server.ResponseStatusException;
import java.time.Instant;
import java.util.*;
import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
class AuthServiceTest {
    UsuarioRepository repo;
    PasswordEncoder encoder;
    AuthService service;
    Usuario u;
    JwtDecoder decoder;
    @BeforeEach void preparar() {
        repo = mock(UsuarioRepository.class);
        encoder = new BCryptPasswordEncoder(4);
        var key = new SecretKeySpec(new byte[32], "HmacSHA256");
        service = new AuthService(repo, encoder, new NimbusJwtEncoder(new ImmutableSecret<>(key)));
        decoder = NimbusJwtDecoder.withSecretKey(key).build();
        u = new Usuario(); u.email="cliente@example.test"; u.nombre="Cliente"; u.rol="CLIENTE"; u.passwordHash=encoder.encode("Clave1234");
        when(repo.findById(u.email)).thenReturn(Optional.of(u));
    }
    void error(int codigo, org.junit.jupiter.api.function.Executable accion) { assertEquals(codigo, assertThrows(ResponseStatusException.class, accion).getStatusCode().value()); }
    @Test void loginValido() { var s=service.login(" CLIENTE@example.test ","Clave1234"); var jwt=decoder.decode(s.token()); assertEquals(u.email,jwt.getSubject()); assertEquals(List.of("CLIENTE"),jwt.getClaimAsStringList("roles")); assertEquals(900,java.time.Duration.between(jwt.getIssuedAt(),jwt.getExpiresAt()).getSeconds()); assertNotEquals(s.refresh(),u.refreshHash); assertNotNull(u.refreshExpira); verify(repo).save(u); }
    @Test void loginIncorrecto(){error(401,()->service.login(u.email,"incorrecta"));}
    @Test void loginNulo(){error(401,()->service.login(null,"Clave1234"));error(401,()->service.login(u.email,null));}
    @Test void usuarioInexistente(){error(401,()->service.login("otro@example.test","Clave1234"));}
    @Test void rolInvalido(){u.rol="OTRO";error(401,()->service.login(u.email,"Clave1234"));u.rol=null;error(401,()->service.login(u.email,"Clave1234"));}
    @Test void refreshValido(){var s=service.login(u.email,"Clave1234");String anterior=u.refreshHash;when(repo.findByRefreshHash(anterior)).thenReturn(Optional.of(u));var nuevo=service.refresh(s.refresh());assertNotEquals(s.refresh(),nuevo.refresh());assertNotEquals(anterior,u.refreshHash);}
    @Test void refreshInvalido(){error(401,()->service.refresh(null));error(401,()->service.refresh("desconocido"));}
    @Test void refreshVencido(){when(repo.findByRefreshHash(anyString())).thenReturn(Optional.of(u));u.refreshExpira=Instant.now().minusSeconds(120);error(401,()->service.refresh("token"));u.refreshExpira=null;error(401,()->service.refresh("token"));u.rol="OTRO";error(401,()->service.refresh("token"));}
    @Test void cerrarSesion(){when(repo.findByRefreshHash(anyString())).thenReturn(Optional.of(u));u.refreshHash="hash";u.refreshExpira=Instant.now();service.logout("token");assertNull(u.refreshHash);assertNull(u.refreshExpira);verify(repo).save(u);}
    @Test void logoutSinToken(){service.logout(null);service.logout("desconocido");verify(repo,never()).save(any());}
    @Test void registroBasico(){service.registro(" NUEVO@example.test "," Nuevo ","Clave1234");var captor=org.mockito.ArgumentCaptor.forClass(Usuario.class);verify(repo).save(captor.capture());var creado=captor.getValue();assertEquals("nuevo@example.test",creado.email);assertEquals("Nuevo",creado.nombre);assertEquals("CLIENTE",creado.rol);assertTrue(encoder.matches("Clave1234",creado.passwordHash));}
    @Test void registroCompleto(){service.registro(u.email,"Cliente","Clave1234"," Perez ","12.345.678-5","912 345 678");assertEquals("Perez",u.apellido);assertEquals("12345678-5",u.rut);assertEquals("912345678",u.telefono);verify(repo,times(2)).save(any(Usuario.class));}
    @Test void registroDuplicado(){when(repo.existsById(u.email)).thenReturn(true);error(409,()->service.registro(u.email,"Cliente","Clave1234"));}
    @Test void registroDatosInvalidos(){error(400,()->service.registro(null,"Cliente","Clave1234"));error(400,()->service.registro(" ","Cliente","Clave1234"));error(400,()->service.registro(u.email,null,"Clave1234"));error(400,()->service.registro(u.email," ","Clave1234"));error(400,()->service.registro(u.email,"Cliente",null));error(400,()->service.registro(u.email,"Cliente","corta"));error(400,()->service.registro(u.email,"Cliente","á".repeat(40)));error(400,()->service.registro("incorrecto","Cliente","Clave1234"));error(400,()->service.registro("a".repeat(250)+"@x.test","Cliente","Clave1234"));error(400,()->service.registro(u.email,"a".repeat(256),"Clave1234"));}
    @Test void apellidoInvalido(){for(String a:Arrays.asList(null,"a","a".repeat(101)))error(400,()->service.registro(u.email,"Cliente","Clave1234",a,"12345678-5","912345678"));}
    @Test void rutInvalido(){for(String r:Arrays.asList(null,"abc","12345678-9"))error(400,()->service.registro(u.email,"Cliente","Clave1234","Perez",r,"912345678"));}
    @Test void telefonoInvalido(){for(String t:Arrays.asList(null,"123","abcdefghj"))error(400,()->service.registro(u.email,"Cliente","Clave1234","Perez","12345678-5",t));}
    @Test void perfilSinDatos(){var p=service.obtenerPerfil(u.email);assertEquals("",p.apellido());assertEquals("",p.rut());assertEquals("",p.telefono());}
    @Test void actualizarPerfil(){var p=service.actualizarPerfil(u.email," Nuevo ",null,null,"Perez","12345678-5","912345678");assertEquals("Nuevo",p.nombre());assertEquals("Perez",p.apellido());assertEquals("12345678-5",p.rut());assertEquals("912345678",p.telefono());}
    @Test void actualizarNombreInvalido(){for(String n:Arrays.asList(null," ","a".repeat(256)))error(400,()->service.actualizarPerfil(u.email,n,null,null));}
    @Test void actualizarPersonal(){u.rol="ADMIN";var p=service.actualizarPerfil(u.email,"Admin",null,null,"Perez","12345678-5","912345678");assertEquals("",p.apellido());}
    @Test void cambioPassword(){u.refreshHash="hash";u.refreshExpira=Instant.now();service.actualizarPerfil(u.email,"Cliente","Clave1234","Nueva1234");assertTrue(encoder.matches("Nueva1234",u.passwordHash));assertNull(u.refreshHash);assertNull(u.refreshExpira);}
    @Test void cambioPasswordInvalido(){error(400,()->service.actualizarPerfil(u.email,"Cliente",null,"Nueva1234"));error(400,()->service.actualizarPerfil(u.email,"Cliente","incorrecta","Nueva1234"));for(String p:List.of("        ","corta","á".repeat(40)))error(400,()->service.actualizarPerfil(u.email,"Cliente","Clave1234",p));}
    @Test void passwordVacioConservaHash(){String hash=u.passwordHash;service.actualizarPerfil(u.email,"Nuevo",null,"");assertEquals(hash,u.passwordHash);}
}
