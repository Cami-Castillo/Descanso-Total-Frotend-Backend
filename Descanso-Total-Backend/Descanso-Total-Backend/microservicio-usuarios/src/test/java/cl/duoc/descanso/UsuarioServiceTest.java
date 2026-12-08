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
class UsuarioServiceTest {
    UsuarioRepository repo; PasswordEncoder encoder; UsuarioService service; Usuario u;
    @BeforeEach void preparar(){repo=mock(UsuarioRepository.class);encoder=new BCryptPasswordEncoder(4);service=new UsuarioService(repo,encoder);u=new Usuario();u.email="staff@example.test";u.nombre="Personal";u.rol="RECEPCION";u.passwordHash=encoder.encode("Clave1234");when(repo.findById(u.email)).thenReturn(Optional.of(u));when(repo.save(any(Usuario.class))).thenAnswer(i->i.getArgument(0));}
    void error(int codigo,org.junit.jupiter.api.function.Executable accion){assertEquals(codigo,assertThrows(ResponseStatusException.class,accion).getStatusCode().value());}
    @Test void listar(){when(repo.findAll()).thenReturn(List.of(u));assertEquals(u.email,service.listar().getFirst().email());}
    @Test void listarLimpieza(){Usuario l=new Usuario();l.rol="LIMPIEZA";l.email="limpieza@example.test";when(repo.findAll()).thenReturn(List.of(u,l));assertEquals(1,service.listarPersonalLimpieza().size());assertEquals(l.email,service.listarPersonalLimpieza().getFirst().email());}
    @Test void obtener(){assertEquals(u.email,service.obtener(" STAFF@example.test ").email());}
    @Test void obtenerInvalido(){error(400,()->service.obtener(null));error(400,()->service.obtener(" "));error(404,()->service.obtener("otro@example.test"));}
    @Test void crear(){var r=service.crear(new UsuarioDatos(" NUEVO@example.test "," Nuevo ","Clave1234","LIMPIEZA"));assertEquals("nuevo@example.test",r.email());assertEquals("Nuevo",r.nombre());var c=org.mockito.ArgumentCaptor.forClass(Usuario.class);verify(repo).save(c.capture());assertTrue(encoder.matches("Clave1234",c.getValue().passwordHash));}
    @Test void duplicado(){when(repo.existsById(u.email)).thenReturn(true);error(409,()->service.crear(new UsuarioDatos(u.email,"Personal","Clave1234","RECEPCION")));}
    @Test void nombreInvalido(){for(String n:Arrays.asList(null," ","a".repeat(256)))error(400,()->service.crear(new UsuarioDatos(u.email,n,"Clave1234","RECEPCION")));}
    @Test void rolInvalido(){for(String r:Arrays.asList(null,"OTRO"))error(400,()->service.crear(new UsuarioDatos(u.email,"Personal","Clave1234",r)));}
    @Test void passwordInvalido(){for(String p:Arrays.asList(null,"corta","á".repeat(40)))error(400,()->service.crear(new UsuarioDatos(u.email,"Personal",p,"RECEPCION")));}
    @Test void emailInvalido(){for(String e:List.of("abc","a".repeat(250)+"@x.test"))error(400,()->service.crear(new UsuarioDatos(e,"Personal","Clave1234","RECEPCION")));}
    @Test void actualizar(){String hash=u.passwordHash;var r=service.actualizar(u.email,new UsuarioDatos(u.email," Nuevo ","",u.rol));assertEquals("Nuevo",r.nombre());assertEquals(hash,u.passwordHash);}
    @Test void actualizarPassword(){u.refreshHash="hash";u.refreshExpira=Instant.now();service.actualizar(u.email,new UsuarioDatos(u.email,"Personal","Nueva1234",u.rol));assertTrue(encoder.matches("Nueva1234",u.passwordHash));assertNull(u.refreshHash);assertNull(u.refreshExpira);}
    @Test void actualizarSinPassword(){String hash=u.passwordHash;service.actualizar(u.email,new UsuarioDatos(u.email,"Personal",null,u.rol));assertEquals(hash,u.passwordHash);}
    @Test void cambiarRolProhibido(){error(400,()->service.actualizar(u.email,new UsuarioDatos(u.email,"Personal","","ADMIN")));}
    @Test void eliminar(){service.eliminar(u.email);verify(repo).delete(u);}
    @Test void eliminarProtegido(){for(String r:List.of("ADMIN","CLIENTE")){u.rol=r;error(403,()->service.eliminar(u.email));}verify(repo,never()).delete(any());}
}
