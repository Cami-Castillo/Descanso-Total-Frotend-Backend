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

class CostoServiceTest {
    private void error(int status, Executable accion) {
        assertEquals(status, assertThrows(ResponseStatusException.class, accion).getStatusCode().value());
    }
    CostoRepository repo=mock(CostoRepository.class);
    CostoService service=new CostoService(repo);
    LocalDate hoy=LocalDate.now(ZoneId.of("America/Santiago"));
    Authentication admin=new UsernamePasswordAuthenticationToken("admin@test.cl",null,List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
    Costo c=new Costo();
    @BeforeEach void preparar() { c.id=1L; c.categoria="Agua"; c.descripcion="Cuenta mensual"; c.monto=10000; c.fecha=hoy; c.responsable="original@test.cl"; when(repo.findById(1L)).thenReturn(Optional.of(c)); when(repo.save(any(Costo.class))).thenAnswer(i->i.getArgument(0)); }
    private CostoService.CostoDatos datos(String categoria,String descripcion,long monto,LocalDate fecha) { return new CostoService.CostoDatos(categoria,descripcion,monto,fecha); }
    @Test void categorias() { assertEquals(10,service.categorias().size()); assertTrue(service.categorias().contains("Agua")); }
    @Test void listar() { when(repo.findAllByOrderByFechaDescIdDesc()).thenReturn(List.of(c)); assertEquals(List.of(c),service.listar(null,null)); }
    @Test void filtrar() { when(repo.findByFechaBetweenOrderByFechaDescIdDesc(hoy.minusDays(1),hoy)).thenReturn(List.of(c)); assertEquals(List.of(c),service.listar(hoy.minusDays(1),hoy)); }
    @Test void periodoInvalido() { error(400,()->service.listar(null,hoy)); error(400,()->service.listar(hoy,null)); error(400,()->service.listar(hoy,hoy.minusDays(1))); }
    @Test void obtener() { assertSame(c,service.obtener(1L)); }
    @Test void inexistente() { error(404,()->service.obtener(99L)); }
    @Test void crear() { Costo nuevo=service.crear(datos(" Agua "," Cuenta mensual ",20000,hoy),admin); assertEquals("Agua",nuevo.categoria); assertEquals("Cuenta mensual",nuevo.descripcion); assertEquals(20000L,nuevo.monto); assertEquals(admin.getName(),nuevo.responsable); }
    @Test void actualizar() { Costo resultado=service.actualizar(1L,datos("Gas","Cuenta de gas",25000,hoy)); assertEquals(25000L,resultado.monto); assertEquals("Gas",resultado.categoria); assertEquals("original@test.cl",resultado.responsable); }
    @Test void invalidos() { error(400,()->service.crear(null,admin)); error(400,()->service.crear(datos(null,"Cuenta mensual",1,hoy),admin)); error(400,()->service.crear(datos("X","Cuenta mensual",1,hoy),admin)); error(400,()->service.crear(datos("Agua",null,1,hoy),admin)); error(400,()->service.crear(datos("Agua","a",1,hoy),admin)); error(400,()->service.crear(datos("Agua","a".repeat(501),1,hoy),admin)); error(400,()->service.crear(datos("Agua","Cuenta mensual",0,hoy),admin)); error(400,()->service.crear(datos("Agua","Cuenta mensual",1,null),admin)); error(400,()->service.crear(datos("Agua","Cuenta mensual",1,hoy.plusDays(1)),admin)); verify(repo,never()).save(any()); }
    @Test void eliminar() { service.eliminar(1L); verify(repo).delete(c); }
    @Test void resumen() { Costo otro=new Costo(); otro.categoria="Gas"; otro.monto=5000; when(repo.findAllByOrderByFechaDescIdDesc()).thenReturn(List.of(c,otro)); Map<String,Object> r=service.resumen(null,null); assertEquals(15000L,r.get("totalCostos")); assertEquals(2,r.get("cantidadRegistros")); Map<?,?> por=(Map<?,?>)r.get("porCategoria"); assertEquals(10000L,por.get("Agua")); assertEquals(5000L,por.get("Gas")); assertEquals(0L,por.get("Personal")); }

}
