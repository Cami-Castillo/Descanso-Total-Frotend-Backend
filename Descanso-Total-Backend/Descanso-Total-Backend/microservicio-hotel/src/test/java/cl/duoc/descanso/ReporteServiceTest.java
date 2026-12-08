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

class ReporteServiceTest {
    private void error(int status, Executable accion) {
        assertEquals(status, assertThrows(ResponseStatusException.class, accion).getStatusCode().value());
    }
    HabitacionRepository habitaciones=mock(HabitacionRepository.class);
    ReservaRepository reservas=mock(ReservaRepository.class);
    PagoRepository pagos=mock(PagoRepository.class);
    NovedadRepository novedades=mock(NovedadRepository.class);
    ReporteService service=new ReporteService(habitaciones,reservas,pagos,novedades);
    private Habitacion habitacion(String estado,String limpieza) { Habitacion h=new Habitacion(); h.estado=estado; h.limpieza=limpieza; return h; }
    private Reserva reserva(String estado) { Reserva r=new Reserva(); r.estado=estado; return r; }
    private Pago pago(String tipo,long monto) { Pago p=new Pago(); p.tipo=tipo; p.monto=monto; return p; }
    private Novedad novedad(String estado) { Novedad n=new Novedad(); n.estado=estado; return n; }
    @Test void ocupacion() { when(habitaciones.findAll()).thenReturn(List.of(habitacion("Disponible","Completada"),habitacion("Ocupada","Completada"),habitacion("En limpieza","Pendiente"))); Map<String,Object> r=service.reporteHabitaciones(); assertEquals(3L,r.get("total")); assertEquals(1L,r.get("disponibles")); assertEquals(1L,r.get("ocupadas")); assertEquals(1L,r.get("enLimpieza")); assertEquals(33.33,r.get("porcentajeOcupacion")); }
    @Test void sinHabitaciones() { assertEquals(0.0,service.reporteHabitaciones().get("porcentajeOcupacion")); }
    @Test void estadosReservas() { when(reservas.findAll()).thenReturn(List.of(reserva("Solicitada"),reserva("Confirmada"),reserva("Cancelada"),reserva("Check-in"),reserva("Check-out"))); Map<String,Object> r=service.reporteReservas(); assertEquals(5,r.get("total")); for(String clave:List.of("solicitadas","confirmadas","canceladas","checkIn","checkOut")) assertEquals(1L,r.get(clave)); }
    @Test void finanzas() { when(pagos.findAll()).thenReturn(List.of(pago("PAGO",100000),pago("PAGO",50000),pago("DEVOLUCION",30000))); Map<String,Object> r=service.reporteFinanzas(); assertEquals(150000L,r.get("ingresos")); assertEquals(30000L,r.get("devoluciones")); assertEquals(120000L,r.get("ingresosNetos")); assertEquals(2L,r.get("cantidadPagos")); assertEquals(1L,r.get("cantidadDevoluciones")); }
    @Test void limpieza() { when(habitaciones.findAll()).thenReturn(List.of(habitacion("Disponible","Completada"),habitacion("En limpieza","Pendiente"),habitacion("En limpieza","En limpieza"))); Map<String,Object> r=service.reporteLimpieza(); assertEquals(1L,r.get("pendientes")); assertEquals(1L,r.get("enProceso")); assertEquals(1L,r.get("completadas")); }
    @Test void novedades() { when(novedades.findAll()).thenReturn(List.of(novedad("Pendiente"),novedad("Resuelta"))); Map<String,Object> r=service.reporteNovedades(); assertEquals(2,r.get("total")); assertEquals(1L,r.get("pendientes")); assertEquals(1L,r.get("resueltas")); }
    @Test void resumen() { assertEquals(5,service.resumen().size()); assertTrue(service.resumen().containsKey("finanzas")); }

}
