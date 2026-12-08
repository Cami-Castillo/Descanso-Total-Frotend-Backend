package cl.duoc.descanso;

import cl.duoc.descanso.model.*;
import cl.duoc.descanso.repository.*;
import cl.duoc.descanso.service.*;
import jakarta.persistence.EntityManager;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.function.Executable;
import org.springframework.data.domain.Sort;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class ServicioServiceTest {
    private void error(int status, Executable accion) {
        assertEquals(status, assertThrows(ResponseStatusException.class, accion).getStatusCode().value());
    }
    ServicioRepository repo=mock(ServicioRepository.class);
    EntityManager em=mock(EntityManager.class);
    ServicioService service=new ServicioService(repo,em);
    Servicio s=new Servicio();
    @BeforeEach void preparar() { s.codigo="SE001"; s.nombre="Spa"; s.precio=25000; when(repo.findByCodigo(s.codigo)).thenReturn(Optional.of(s)); when(repo.bloquear(s.codigo)).thenReturn(Optional.of(s)); when(repo.save(any(Servicio.class))).thenAnswer(i->i.getArgument(0)); }
    private ServicioService.ServicioDatos datos(String codigo,String nombre,long precio) { return new ServicioService.ServicioDatos(codigo,nombre,precio); }
    @Test void listar() { when(repo.findAll(Sort.by("codigo"))).thenReturn(List.of(s)); assertEquals(List.of(s),service.listar()); }
    @Test void obtener() { assertSame(s,service.obtener(" se001 ")); }
    @Test void inexistente() { error(404,()->service.obtener("SE999")); }
    @Test void crear() { Servicio nuevo=service.crear(datos(" se005 "," Lavandería ",15000)); assertEquals("SE005",nuevo.codigo); assertEquals("Lavandería",nuevo.nombre); assertEquals(15000L,nuevo.precio); verify(em).persist(nuevo); verify(em).flush(); }
    @Test void codigoDuplicado() { when(repo.existsByCodigo(s.codigo)).thenReturn(true); error(409,()->service.crear(datos(s.codigo,"Otro",1))); }
    @Test void nombreDuplicado() { when(repo.existsByNombreIgnoreCase("Spa")).thenReturn(true); error(409,()->service.crear(datos("SE005","Spa",1))); }
    @Test void invalidos() { error(400,()->service.crear(null)); error(400,()->service.crear(datos(null,"Spa",1))); error(400,()->service.crear(datos("X","Spa",1))); error(400,()->service.crear(datos("SE005",null,1))); error(400,()->service.crear(datos("SE005","A",1))); error(400,()->service.crear(datos("SE005","A".repeat(256),1))); error(400,()->service.crear(datos("SE005","Spa",0))); verify(em,never()).persist(any()); }
    @Test void actualizar() { assertEquals(30000L,service.actualizar(s.codigo,datos(s.codigo,s.nombre,30000)).precio); verify(repo).save(s); }
    @Test void codigoInmutable() { error(400,()->service.actualizar(s.codigo,datos("SE002",s.nombre,1))); }
    @Test void nombreInmutable() { error(400,()->service.actualizar(s.codigo,datos(s.codigo,"Otro",1))); }
    @Test void eliminar() { service.eliminar(s.codigo); verify(repo).delete(s); }
    @Test void eliminarInexistente() { error(404,()->service.eliminar("SE999")); }

}
