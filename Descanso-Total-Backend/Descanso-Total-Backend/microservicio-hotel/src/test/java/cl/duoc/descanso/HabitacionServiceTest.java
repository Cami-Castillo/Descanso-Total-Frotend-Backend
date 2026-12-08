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

class HabitacionServiceTest {
    private void error(int status, Executable accion) {
        assertEquals(status, assertThrows(ResponseStatusException.class, accion).getStatusCode().value());
    }
    HabitacionRepository repo = mock(HabitacionRepository.class);
    ReservaRepository reservas = mock(ReservaRepository.class);
    EntityManager em = mock(EntityManager.class);
    HabitacionService service = new HabitacionService(repo, reservas, em);
    Habitacion h = new Habitacion();
    @BeforeEach void preparar() {
        h.codigo="HAB001"; h.clave="simple-1"; h.nombre="Simple 1";
        h.capacidad=2; h.precio=65000; h.estado="Disponible";
        when(repo.findById(h.codigo)).thenReturn(Optional.of(h));
        when(repo.bloquear(h.codigo)).thenReturn(Optional.of(h));
        when(repo.findAll()).thenReturn(List.of(h));
        when(repo.save(any(Habitacion.class))).thenAnswer(i -> i.getArgument(0));
    }
    private HabitacionService.HabitacionDatos datos(String codigo,String clave,String nombre,int capacidad,long precio) {
        return new HabitacionService.HabitacionDatos(codigo,clave,nombre,capacidad,precio);
    }
    @Test void listar() { when(repo.findAll(Sort.by("codigo"))).thenReturn(List.of(h)); assertEquals(List.of(h),service.listar()); }
    @Test void obtener() { assertSame(h,service.obtener(" hab001 ")); }
    @Test void inexistente() { error(404,()->service.obtener("HAB999")); }
    @Test void crear() { Habitacion nueva=service.crear(datos(" hab081 "," doble-81 "," Doble 81 ",2,85000)); assertEquals("HAB081",nueva.codigo); assertEquals("doble-81",nueva.clave); assertEquals("Disponible",nueva.estado); assertEquals("Completada",nueva.limpieza); assertEquals(85000L,nueva.precio); verify(em).persist(nueva); verify(em).flush(); }
    @Test void codigoDuplicado() { when(repo.existsById(h.codigo)).thenReturn(true); error(409,()->service.crear(datos(h.codigo,"otra","Otra",1,1))); }
    @Test void nombreDuplicado() { error(409,()->service.crear(datos("HAB081","otra","SIMPLE 1",1,1))); }
    @Test void claveDuplicada() { error(409,()->service.crear(datos("HAB081","SIMPLE-1","Otra",1,1))); }
    @Test void datosInvalidos() { error(400,()->service.crear(null)); error(400,()->service.crear(datos("X","a","b",1,1))); error(400,()->service.crear(datos("HAB081","","b",1,1))); error(400,()->service.crear(datos("HAB081","a","",1,1))); error(400,()->service.crear(datos("HAB081","a","b",0,1))); error(400,()->service.crear(datos("HAB081","a","b",1,0))); verify(em,never()).persist(any()); }
    @Test void actualizar() { assertEquals(90000L,service.actualizar(h.codigo,datos(h.codigo,h.clave,h.nombre,2,90000)).precio); verify(repo).save(h); }
    @Test void codigoInmutable() { error(400,()->service.actualizar(h.codigo,datos("HAB002",h.clave,h.nombre,2,1))); }
    @Test void nombreConHistorial() { when(reservas.existsByCuarto_Codigo(h.codigo)).thenReturn(true); error(409,()->service.actualizar(h.codigo,datos(h.codigo,h.clave,"Nuevo",2,1))); }
    @Test void capacidadConReservaActiva() { when(reservas.existsByCuarto_CodigoAndEstadoInAndHuespedesGreaterThan(eq(h.codigo),anyCollection(),eq(1))).thenReturn(true); error(409,()->service.actualizar(h.codigo,datos(h.codigo,h.clave,h.nombre,1,1))); }
    @Test void eliminar() { service.eliminar(h.codigo); verify(repo).delete(h); }
    @Test void eliminarOcupada() { h.estado="Ocupada"; error(409,()->service.eliminar(h.codigo)); verify(repo,never()).delete(any()); }
    @Test void eliminarConHistorial() { when(reservas.existsByCuarto_Codigo(h.codigo)).thenReturn(true); error(409,()->service.eliminar(h.codigo)); }
    @Test void eliminarInexistente() { error(404,()->service.eliminar("HAB999")); }

}
