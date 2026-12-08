package cl.duoc.descanso.config;
import cl.duoc.descanso.repository.UsuarioRepository;
import cl.duoc.descanso.service.AuthService;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
import static org.junit.jupiter.api.Assertions.*;
class DatosInicialesTest {
    @Test void sinPassword() throws Exception {var repo=mock(UsuarioRepository.class);var auth=mock(AuthService.class);var config=new DatosIniciales();config.seed(repo,auth,null).run();config.seed(repo,auth,"corta").run();verifyNoInteractions(repo,auth);}
    @Test void creaCuatro() throws Exception {var repo=mock(UsuarioRepository.class);var auth=mock(AuthService.class);new DatosIniciales().seed(repo,auth,"Clave1234").run();verify(auth,times(4)).crear(anyString(),anyString(),eq("Clave1234"),anyString());verify(auth).crear("admin@descanso.test","Administrador","Clave1234","ADMIN");}
    @Test void noDuplica() throws Exception {var repo=mock(UsuarioRepository.class);var auth=mock(AuthService.class);when(repo.existsById(anyString())).thenReturn(true);new DatosIniciales().seed(repo,auth,"Clave1234").run();verifyNoInteractions(auth);}
    @Test void secretoCorto(){assertThrows(IllegalArgumentException.class,()->new SecurityConfig().key("corto"));}
}
