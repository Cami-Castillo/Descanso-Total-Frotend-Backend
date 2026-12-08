package cl.duoc.descanso;
import cl.duoc.descanso.config.SecurityConfig;
import cl.duoc.descanso.controller.AuthController;
import cl.duoc.descanso.controller.UsuarioController;
import cl.duoc.descanso.service.AuthService;
import cl.duoc.descanso.service.UsuarioService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.http.MediaType;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import java.util.List;
import static org.mockito.Mockito.*;
import static org.mockito.ArgumentMatchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.containsString;
@WebMvcTest(controllers={AuthController.class,UsuarioController.class},properties={"app.jwt.secret=solo-pruebas-012345678901234567890123456789","app.cookie.secure=false"})
@Import(SecurityConfig.class)
class SecurityConfigTest {
    @Autowired MockMvc mvc;
    @Autowired JwtEncoder jwt;
    @MockitoBean AuthService auth;
    @MockitoBean UsuarioService usuarios;
    String token(String rol,boolean expirado){Instant now=Instant.now();var claims=JwtClaimsSet.builder().issuer("descanso-total").subject("prueba@example.test").issuedAt(now.minusSeconds(3600)).expiresAt(expirado?now.minusSeconds(300):now.plusSeconds(900)).claim("roles",List.of(rol)).build();return "Bearer "+jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();}
    AuthService.Sesion sesion(){return new AuthService.Sesion("access","prueba@example.test","Prueba","CLIENTE","refresh-demo");}
    AuthService.Perfil perfil(){return new AuthService.Perfil("prueba@example.test","Prueba","CLIENTE","Perez","12345678-5","912345678");}
    String datos(){return "{\"email\":\"prueba@example.test\",\"nombre\":\"Prueba\",\"password\":\"Clave1234\",\"rol\":\"RECEPCION\"}";}
    @Test void loginPublico() throws Exception {when(auth.login(anyString(),anyString())).thenReturn(sesion());mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON).content(datos())).andExpect(status().isOk()).andExpect(jsonPath("$.token").value("access")).andExpect(jsonPath("$.refresh").doesNotExist()).andExpect(header().string("Set-Cookie",containsString("HttpOnly"))).andExpect(header().string("Set-Cookie",containsString("SameSite=Strict")));}
    @Test void registroPublico() throws Exception {mvc.perform(post("/api/v1/auth/registro").contentType(MediaType.APPLICATION_JSON).content(datos())).andExpect(status().isCreated());verify(auth).registro(eq("prueba@example.test"),eq("Prueba"),eq("Clave1234"),isNull(),isNull(),isNull());}
    @Test void refreshPublico() throws Exception {when(auth.refresh("refresh-demo")).thenReturn(sesion());mvc.perform(post("/api/v1/auth/refresh").cookie(new Cookie("dt_refresh","refresh-demo"))).andExpect(status().isOk());}
    @Test void logoutPublico() throws Exception {mvc.perform(post("/api/v1/auth/logout").cookie(new Cookie("dt_refresh","refresh-demo"))).andExpect(status().isNoContent()).andExpect(header().string("Set-Cookie",containsString("Max-Age=0")));verify(auth).logout("refresh-demo");}
    @Test void perfilSinToken() throws Exception {mvc.perform(get("/api/v1/auth/me")).andExpect(status().isUnauthorized());}
    @Test void perfilValido() throws Exception {when(auth.obtenerPerfil("prueba@example.test")).thenReturn(perfil());mvc.perform(get("/api/v1/auth/me").header("Authorization",token("CLIENTE",false))).andExpect(status().isOk()).andExpect(jsonPath("$.email").value("prueba@example.test"));}
    @Test void perfilEditar() throws Exception {when(auth.actualizarPerfil(eq("prueba@example.test"),eq("Prueba"),isNull(),isNull(),isNull(),isNull(),isNull())).thenReturn(perfil());mvc.perform(put("/api/v1/auth/me").header("Authorization",token("CLIENTE",false)).contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"Prueba\"}")).andExpect(status().isOk());}
    @Test void perfilCambiarPassword() throws Exception {when(auth.actualizarPerfil(eq("prueba@example.test"),eq("Prueba"),eq("Clave1234"),eq("Nueva1234"),isNull(),isNull(),isNull())).thenReturn(perfil());mvc.perform(put("/api/v1/auth/me").header("Authorization",token("CLIENTE",false)).contentType(MediaType.APPLICATION_JSON).content("{\"nombre\":\"Prueba\",\"passwordActual\":\"Clave1234\",\"passwordNueva\":\"Nueva1234\"}")).andExpect(status().isOk()).andExpect(header().string("Set-Cookie",containsString("Max-Age=0")));}
    @Test void jwtInvalido() throws Exception {mvc.perform(get("/api/v1/auth/me").header("Authorization","Bearer invalido")).andExpect(status().isUnauthorized());}
    @Test void jwtExpirado() throws Exception {mvc.perform(get("/api/v1/auth/me").header("Authorization",token("CLIENTE",true))).andExpect(status().isUnauthorized());}
    @Test void adminLista() throws Exception {when(usuarios.listar()).thenReturn(List.of());mvc.perform(get("/api/v1/usuarios").header("Authorization",token("ADMIN",false))).andExpect(status().isOk());}
    @Test void clienteNoLista() throws Exception {mvc.perform(get("/api/v1/usuarios").header("Authorization",token("CLIENTE",false))).andExpect(status().isForbidden());}
    @Test void recepcionListaLimpieza() throws Exception {when(usuarios.listarPersonalLimpieza()).thenReturn(List.of());mvc.perform(get("/api/v1/usuarios/limpieza").header("Authorization",token("RECEPCION",false))).andExpect(status().isOk());}
    @Test void clienteNoListaLimpieza() throws Exception {mvc.perform(get("/api/v1/usuarios/limpieza").header("Authorization",token("CLIENTE",false))).andExpect(status().isForbidden());}
    @Test void adminObtiene() throws Exception {when(usuarios.obtener("prueba@example.test")).thenReturn(new UsuarioService.UsuarioRespuesta("prueba@example.test","Prueba","RECEPCION"));mvc.perform(get("/api/v1/usuarios/prueba@example.test").header("Authorization",token("ADMIN",false))).andExpect(status().isOk());}
    @Test void adminCrea() throws Exception {when(usuarios.crear(any())).thenReturn(new UsuarioService.UsuarioRespuesta("prueba@example.test","Prueba","RECEPCION"));mvc.perform(post("/api/v1/usuarios").header("Authorization",token("ADMIN",false)).contentType(MediaType.APPLICATION_JSON).content(datos())).andExpect(status().isCreated());}
    @Test void adminActualiza() throws Exception {when(usuarios.actualizar(anyString(),any())).thenReturn(new UsuarioService.UsuarioRespuesta("prueba@example.test","Prueba","RECEPCION"));mvc.perform(put("/api/v1/usuarios/prueba@example.test").header("Authorization",token("ADMIN",false)).contentType(MediaType.APPLICATION_JSON).content(datos())).andExpect(status().isOk());}
    @Test void adminElimina() throws Exception {mvc.perform(delete("/api/v1/usuarios/prueba@example.test").header("Authorization",token("ADMIN",false))).andExpect(status().isNoContent());verify(usuarios).eliminar("prueba@example.test");}
    @Test void recepcionNoCrea() throws Exception {mvc.perform(post("/api/v1/usuarios").header("Authorization",token("RECEPCION",false)).contentType(MediaType.APPLICATION_JSON).content(datos())).andExpect(status().isForbidden());}
    @Test void clienteNoElimina() throws Exception {mvc.perform(delete("/api/v1/usuarios/prueba@example.test").header("Authorization",token("CLIENTE",false))).andExpect(status().isForbidden());}
}
