package cl.duoc.descanso;

import cl.duoc.descanso.model.*;
import cl.duoc.descanso.repository.*;
import cl.duoc.descanso.service.HotelService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class HotelServiceTest {
    HabitacionRepository habitaciones;
    ReservaRepository reservas;
    ServicioRepository servicios;
    PagoRepository pagos;
    EntityManager em;
    HotelService service;
    Habitacion h;
    Reserva r;
    LocalDate hoy;
    Authentication admin = auth("admin@test.cl", "ADMIN");
    Authentication cliente = auth("cliente@test.cl", "CLIENTE");
    Authentication limpieza = auth("limpieza@test.cl", "LIMPIEZA");

    private Authentication auth(String email, String rol) {
        return new UsernamePasswordAuthenticationToken(email, null, List.of(new SimpleGrantedAuthority("ROLE_" + rol)));
    }

    @BeforeEach void preparar() {
        habitaciones = mock(HabitacionRepository.class);
        reservas = mock(ReservaRepository.class);
        servicios = mock(ServicioRepository.class);
        pagos = mock(PagoRepository.class);
        em = mock(EntityManager.class);
        service = new HotelService(habitaciones, reservas, servicios, pagos);
        ReflectionTestUtils.setField(service, "entityManager", em);
        hoy = LocalDate.now(ZoneId.of("America/Santiago"));
        h = new Habitacion();
        h.codigo = "HAB001"; h.clave = "simple"; h.nombre = "Simple";
        h.capacidad = 2; h.precio = 65000; h.estado = "Disponible"; h.limpieza = "Completada"; h.persona = "";
        r = new Reserva();
        r.codigo = "DT-000001"; r.cuarto = h; r.habitacion = h.nombre;
        r.propietario = "cliente@test.cl"; r.nombre = "Ana"; r.apellido = "Perez";
        r.email = "cliente@test.cl"; r.rut = "20345345-0"; r.telefono = "912345678";
        r.entrada = hoy; r.salida = hoy.plusDays(2); r.huespedes = 2;
        r.precio = 65000; r.noches = 2; r.total = 130000; r.estado = "Confirmada";
        when(habitaciones.findAll()).thenReturn(List.of(h));
        when(habitaciones.bloquear(h.codigo)).thenReturn(Optional.of(h));
        when(reservas.findById(r.codigo)).thenReturn(Optional.of(r));
        when(reservas.bloquear(r.codigo)).thenReturn(Optional.of(r));
        when(reservas.save(any(Reserva.class))).thenAnswer(i -> i.getArgument(0));
        when(pagos.save(any(Pago.class))).thenAnswer(i -> i.getArgument(0));
        doAnswer(i -> { ReservaCorrelativo correlativo = i.getArgument(0); ReflectionTestUtils.setField(correlativo, "id", 2L); return null; }).when(em).persist(any(ReservaCorrelativo.class));
    }
    private void error(int codigo, org.junit.jupiter.api.function.Executable accion) {
        assertEquals(codigo, assertThrows(ResponseStatusException.class, accion).getStatusCode().value());
    }
    private Pago pago(long monto) { Pago p = new Pago(); p.tipo = "PAGO"; p.monto = monto; return p; }
    @Test void cruces() { assertTrue(HotelService.cruza(hoy,hoy.plusDays(3),hoy.plusDays(1),hoy.plusDays(4))); assertFalse(HotelService.cruza(hoy,hoy.plusDays(3),hoy.plusDays(3),hoy.plusDays(4))); }
    @Test void catalogo() { assertEquals(h.codigo, service.habitaciones().get(0).codigo()); }
    @Test void disponible() { assertEquals(1, service.disponibles(hoy,hoy.plusDays(1),2).size()); }
    @Test void capacidadInsuficiente() { assertTrue(service.disponibles(hoy,hoy.plusDays(1),3).isEmpty()); }
    @Test void fechasInvalidas() { error(400, () -> service.disponibles(hoy,hoy,1)); }
    @Test void fechaPasada() { error(400, () -> service.disponibles(hoy.minusDays(1),hoy,1)); }
    @Test void huespedesInvalidos() { error(400, () -> service.disponibles(hoy,hoy.plusDays(1),0)); }
    @Test void ocupada() { h.estado="Ocupada"; assertTrue(service.disponibles(hoy,hoy.plusDays(1),1).isEmpty()); }
    @Test void enLimpieza() { h.estado="En limpieza"; assertTrue(service.disponibles(hoy,hoy.plusDays(1),1).isEmpty()); }
    @Test void reservaSuperpuesta() { when(reservas.findAll()).thenReturn(List.of(r)); assertTrue(service.disponibles(hoy,hoy.plusDays(1),1).isEmpty()); }
    @Test void canceladaNoBloquea() { r.estado="Cancelada"; when(reservas.findAll()).thenReturn(List.of(r)); assertEquals(1,service.disponibles(hoy,hoy.plusDays(1),1).size()); }
    @Test void crear() { Reserva creada=service.crear(r,cliente); assertEquals("DT-000002",creada.codigo); assertEquals("Solicitada",creada.estado); assertEquals(130000L,creada.total); assertEquals(cliente.getName(),creada.propietario); }
    @Test void contactoInvalido() { r.email="incorrecto"; error(400,()->service.crear(r,cliente)); }
    @Test void crearSinCapacidad() { r.huespedes=3; error(409,()->service.crear(r,cliente)); }
    @Test void listarAdmin() { when(reservas.findAll()).thenReturn(List.of(r)); assertEquals(List.of(r),service.listar(admin)); }
    @Test void listarCliente() { when(reservas.findByPropietarioOrderByEntradaDesc(cliente.getName())).thenReturn(List.of(r)); assertEquals(List.of(r),service.listar(cliente)); }
    @Test void buscarPropia() { assertSame(r,service.buscar(" dt-000001 ",cliente)); }
    @Test void buscarAjena() { error(404,()->service.buscar(r.codigo,auth("otro@test.cl","CLIENTE"))); }
    @Test void buscarInexistente() { error(404,()->service.buscar("DT-999999",admin)); }
    @Test void sinPermisos() { error(403,()->service.listar(limpieza)); }
    @Test void sinAutenticacion() { error(403,()->service.listar(null)); }
    @Test void confirmar() { r.estado="Solicitada"; assertEquals("Confirmada",service.estado(r.codigo,"confirmar",admin).estado); }
    @Test void confirmarDosVeces() { error(409,()->service.estado(r.codigo,"confirmar",admin)); }
    @Test void clienteNoConfirma() { error(403,()->service.estado(r.codigo,"confirmar",cliente)); }
    @Test void accionDesconocida() { error(400,()->service.estado(r.codigo,"otra",admin)); }
    @Test void consultarSaldo() { when(pagos.findByCodigoReservaOrderByIdAsc(r.codigo)).thenReturn(List.of(pago(50000))); assertEquals(80000L,service.consultarPagos(r.codigo,cliente).saldo()); }
    @Test void pagar() { Pago p=service.pagar(r.codigo,cliente); assertEquals("PAGO",p.tipo); assertEquals(130000L,p.monto); assertEquals(r.codigo,p.codigoReserva); }
    @Test void pagarSolicitada() { r.estado="Solicitada"; error(409,()->service.pagar(r.codigo,cliente)); }
    @Test void pagarSinSaldo() { when(pagos.findByCodigoReservaOrderByIdAsc(r.codigo)).thenReturn(List.of(pago(r.total))); error(409,()->service.pagar(r.codigo,cliente)); }
    @Test void cancelarConDevolucion() { when(pagos.findByCodigoReservaOrderByIdAsc(r.codigo)).thenReturn(List.of(pago(50000))); assertEquals("Cancelada",service.cancelar(r.codigo,cliente).estado); verify(pagos).save(argThat(p->p.tipo.equals("DEVOLUCION") && p.monto==50000)); }
    @Test void cancelarSinPago() { assertEquals("Cancelada",service.cancelar(r.codigo,cliente).estado); verify(pagos,never()).save(any()); }
    @Test void cancelarCheckIn() { r.estado="Check-in"; error(409,()->service.cancelar(r.codigo,cliente)); }
    @Test void saldoCancelado() { r.estado="Cancelada"; assertEquals(0L,service.consultarPagos(r.codigo,cliente).saldo()); }
    @Test void editar() { r.salida=hoy.plusDays(3); assertEquals(195000L,service.editar(r.codigo,r,cliente).total); }
    @Test void editarPagada() { when(pagos.findByCodigoReservaOrderByIdAsc(r.codigo)).thenReturn(List.of(pago(1))); error(409,()->service.editar(r.codigo,r,cliente)); }
    @Test void editarCancelada() { r.estado="Cancelada"; error(409,()->service.editar(r.codigo,r,cliente)); }
    @Test void checkIn() { when(pagos.findByCodigoReservaOrderByIdAsc(r.codigo)).thenReturn(List.of(pago(r.total))); assertEquals("Check-in",service.estado(r.codigo,"check-in",admin).estado); assertEquals("Ocupada",h.estado); }
    @Test void checkInSinPago() { error(409,()->service.estado(r.codigo,"check-in",admin)); }
    @Test void checkOut() { r.estado="Check-in"; r.entrada=hoy.minusDays(2); r.salida=hoy; h.estado="Ocupada"; when(pagos.findByCodigoReservaOrderByIdAsc(r.codigo)).thenReturn(List.of(pago(r.total))); assertEquals("Check-out",service.estado(r.codigo,"check-out",admin).estado); assertEquals("Pendiente",h.limpieza); assertEquals("En limpieza",h.estado); }
    @Test void checkOutAnticipado() { r.estado="Check-in"; when(pagos.findByCodigoReservaOrderByIdAsc(r.codigo)).thenReturn(List.of(pago(r.total))); error(409,()->service.estado(r.codigo,"check-out",admin)); }
    @Test void asignarLimpieza() { service.limpieza(h.codigo,limpieza.getName(),"En limpieza",admin); assertEquals(limpieza.getName(),h.persona); assertEquals("En limpieza",h.estado); }
    @Test void completarLimpieza() { h.persona=limpieza.getName(); h.limpieza="En limpieza"; h.estado="En limpieza"; service.limpieza(h.codigo,h.persona,"Completada",limpieza); assertEquals("Disponible",h.estado); }
    @Test void limpiezaAjena() { h.persona="otro@test.cl"; h.limpieza="En limpieza"; error(403,()->service.limpieza(h.codigo,h.persona,"Completada",limpieza)); }
    @Test void limpiezaOcupada() { h.estado="Ocupada"; error(409,()->service.limpieza(h.codigo,limpieza.getName(),"En limpieza",admin)); }
    @Test void limpiezaSinPersona() { error(400,()->service.limpieza(h.codigo,"","En limpieza",admin)); }
    @Test void limpiezaSinAsignacion() { error(409,()->service.limpieza(h.codigo,"","Completada",admin)); }
    @Test void limpiezaEstadoInvalido() { error(400,()->service.limpieza(h.codigo,"","otro",admin)); }
    @Test void limpiezaCliente() { error(403,()->service.limpiezas(cliente)); }
    @Test void limpiezaFiltrada() { assertTrue(service.limpiezas(limpieza).isEmpty()); h.persona=limpieza.getName(); assertTrue(service.limpiezas(limpieza).containsKey(h.codigo)); }
    @Test void reportesAdmin() { when(reservas.findAll()).thenReturn(List.of(r)); assertEquals(List.of(r),service.reportes(admin)); }
    @Test void reportesCliente() { error(403,()->service.reportes(cliente)); }
    @Test void alertaHabitacion() { h.estado="En limpieza"; when(reservas.findAll()).thenReturn(List.of(r)); assertEquals(r.codigo,service.alertas(admin).get(0).get("codigo")); }
    @Test void agregarServicio() { Servicio s=new Servicio(); s.nombre="Spa"; s.precio=25000; when(servicios.findById(s.nombre)).thenReturn(Optional.of(s)); DetalleServicio d=new DetalleServicio(); d.nombre=s.nombre; d.cantidad=2; assertEquals(180000L,service.servicios(r.codigo,List.of(d),cliente).total); }
    @Test void servicioDesconocido() { DetalleServicio d=new DetalleServicio(); d.nombre="Otro"; d.cantidad=1; error(400,()->service.servicios(r.codigo,List.of(d),cliente)); }
    @Test void servicioCantidadInvalida() { DetalleServicio d=new DetalleServicio(); d.nombre="Spa"; d.cantidad=0; error(400,()->service.servicios(r.codigo,List.of(d),cliente)); }
    @Test void servicioListaNula() { error(400,()->service.servicios(r.codigo,null,cliente)); }
    @Test void servicioEstadoInvalido() { r.estado="Solicitada"; error(409,()->service.servicios(r.codigo,List.of(),cliente)); }
}
