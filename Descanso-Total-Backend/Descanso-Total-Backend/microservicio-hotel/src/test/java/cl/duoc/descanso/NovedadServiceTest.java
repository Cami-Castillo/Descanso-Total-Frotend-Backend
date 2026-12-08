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

class NovedadServiceTest {
    private void error(int status, Executable accion) {
        assertEquals(status, assertThrows(ResponseStatusException.class, accion).getStatusCode().value());
    }
    NovedadRepository repo=mock(NovedadRepository.class);
    HabitacionRepository habitaciones=mock(HabitacionRepository.class);
    NovedadService service=new NovedadService(repo,habitaciones);
    Habitacion h=new Habitacion(); Novedad n=new Novedad();
    Authentication admin=auth("admin@test.cl","ADMIN");
    Authentication personal=auth("limpieza@test.cl","LIMPIEZA");
    private Authentication auth(String email,String rol) { return new UsernamePasswordAuthenticationToken(email,null,List.of(new SimpleGrantedAuthority("ROLE_"+rol))); }
    @BeforeEach void preparar() { h.codigo="HAB001"; h.persona=personal.getName(); n.id=1L; n.estado="Pendiente"; when(habitaciones.bloquear(h.codigo)).thenReturn(Optional.of(h)); when(repo.findById(1L)).thenReturn(Optional.of(n)); when(repo.save(any(Novedad.class))).thenAnswer(i->i.getArgument(0)); }
    @Test void listarAdmin() { when(repo.findAllByOrderByFechaDesc()).thenReturn(List.of(n)); assertEquals(List.of(n),service.listar(admin)); }
    @Test void listarLimpieza() { when(repo.findByResponsableOrderByFechaDesc(personal.getName())).thenReturn(List.of(n)); assertEquals(List.of(n),service.listar(personal)); }
    @Test void crear() { Novedad resultado=service.crear(new NovedadService.NovedadDatos(" hab001 "," Toalla dañada "),personal); assertEquals(h.codigo,resultado.habitacion); assertEquals("Toalla dañada",resultado.descripcion); assertEquals("Pendiente",resultado.estado); assertEquals(personal.getName(),resultado.responsable); assertNotNull(resultado.fecha); }
    @Test void crearAdmin() { assertEquals(admin.getName(),service.crear(new NovedadService.NovedadDatos(h.codigo,"Toalla dañada"),admin).responsable); }
    @Test void habitacionAjena() { error(403,()->service.crear(new NovedadService.NovedadDatos(h.codigo,"Toalla dañada"),auth("otro@test.cl","LIMPIEZA"))); }
    @Test void habitacionInexistente() { error(404,()->service.crear(new NovedadService.NovedadDatos("HAB999","Toalla dañada"),admin)); }
    @Test void datosInvalidos() { error(400,()->service.crear(null,admin)); error(400,()->service.crear(new NovedadService.NovedadDatos(null,"Toalla dañada"),admin)); error(400,()->service.crear(new NovedadService.NovedadDatos("","Toalla dañada"),admin)); error(400,()->service.crear(new NovedadService.NovedadDatos(h.codigo,null),admin)); error(400,()->service.crear(new NovedadService.NovedadDatos(h.codigo,"a"),admin)); error(400,()->service.crear(new NovedadService.NovedadDatos(h.codigo,"a".repeat(501)),admin)); }
    @Test void resolver() { assertEquals("Resuelta",service.resolver(1L).estado); verify(repo).save(n); }
    @Test void resolverInexistente() { error(404,()->service.resolver(99L)); }

}
