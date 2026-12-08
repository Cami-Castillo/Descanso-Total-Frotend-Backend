package cl.duoc.descanso;

import cl.duoc.descanso.config.SecurityConfig;
import cl.duoc.descanso.controller.*;
import cl.duoc.descanso.model.Habitacion;
import cl.duoc.descanso.model.Reserva;
import cl.duoc.descanso.model.Servicio;
import cl.duoc.descanso.model.Costo;
import cl.duoc.descanso.model.Novedad;
import cl.duoc.descanso.model.Pago;
import cl.duoc.descanso.service.*;
import java.util.List;
import java.util.Map;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers={HotelController.class,HabitacionController.class,ServicioController.class,CostoController.class,NovedadController.class,PagoController.class,ReporteController.class}, properties="app.jwt.secret=secreto-exclusivo-para-pruebas-automatizadas-123456")
@Import(SecurityConfig.class)
class SecurityConfigTest {
    @Autowired MockMvc mvc;
    @Autowired JwtEncoder encoder;
    @MockitoBean HotelService hotel;
    @MockitoBean HabitacionService habitaciones;
    @MockitoBean ServicioService servicios;
    @MockitoBean CostoService costos;
    @MockitoBean NovedadService novedades;
    @MockitoBean ReporteService reportes;

    @Test void catalogoPublico() throws Exception {
        when(hotel.habitaciones()).thenReturn(List.of());
        mvc.perform(get("/api/v1/habitaciones/catalogo")).andExpect(status().isOk());
    }
    @Test void disponibilidadPublica() throws Exception {
        mvc.perform(get("/api/v1/habitaciones/disponibles").param("entrada","2030-01-01").param("salida","2030-01-02").param("personas","2")).andExpect(status().isOk());
    }
    @Test void reservasSinToken() throws Exception {
        mvc.perform(get("/api/v1/reservas")).andExpect(status().isUnauthorized());
    }
    @Test void tokenInvalido() throws Exception {
        mvc.perform(get("/api/v1/reservas").header("Authorization","Bearer invalido")).andExpect(status().isUnauthorized());
    }
    private String token(String rol, String issuer, Instant expiracion) {
        Instant ahora=Instant.now();
        JwtClaimsSet claims=JwtClaimsSet.builder().issuer(issuer).subject("prueba@test.cl").issuedAt(ahora.minusSeconds(600)).expiresAt(expiracion).claim("roles",List.of(rol)).build();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue();
    }
    @Test void jwtAdminValido() throws Exception {
        when(reportes.resumen()).thenReturn(Map.of("total",1));
        mvc.perform(get("/api/v1/reportes/resumen").header("Authorization","Bearer "+token("ADMIN","descanso-total",Instant.now().plusSeconds(300)))).andExpect(status().isOk()).andExpect(jsonPath("$.total").value(1));
    }
    @Test void jwtClienteNoReportes() throws Exception {
        mvc.perform(get("/api/v1/reportes/resumen").header("Authorization","Bearer "+token("CLIENTE","descanso-total",Instant.now().plusSeconds(300)))).andExpect(status().isForbidden());
    }
    @Test void jwtExpirado() throws Exception {
        mvc.perform(get("/api/v1/reservas").header("Authorization","Bearer "+token("CLIENTE","descanso-total",Instant.now().minusSeconds(180)))).andExpect(status().isUnauthorized());
    }
    @Test void jwtEmisorIncorrecto() throws Exception {
        mvc.perform(get("/api/v1/reservas").header("Authorization","Bearer "+token("CLIENTE","otro-emisor",Instant.now().plusSeconds(300)))).andExpect(status().isUnauthorized());
    }
    @Test @WithMockUser(roles="LIMPIEZA") void limpiezaNoReservas() throws Exception {
        mvc.perform(get("/api/v1/reservas")).andExpect(status().isForbidden());
    }
    @Test @WithMockUser(roles="CLIENTE") void clienteNoHabitacionesAdmin() throws Exception {
        mvc.perform(get("/api/v1/habitaciones")).andExpect(status().isForbidden());
    }
    @Test @WithMockUser(roles="RECEPCION") void recepcionLeeHabitaciones() throws Exception {
        mvc.perform(get("/api/v1/habitaciones")).andExpect(status().isOk());
    }
    @Test @WithMockUser(roles="RECEPCION") void recepcionNoEliminaHabitacion() throws Exception {
        mvc.perform(delete("/api/v1/habitaciones/HAB001")).andExpect(status().isForbidden());
    }
    @Test @WithMockUser(roles="CLIENTE") void clienteLeeServicios() throws Exception {
        mvc.perform(get("/api/v1/servicios")).andExpect(status().isOk());
    }
    @Test @WithMockUser(roles="CLIENTE") void clienteNoCreaServicio() throws Exception {
        mvc.perform(post("/api/v1/servicios").contentType(MediaType.APPLICATION_JSON).content("{\"codigo\":\"SE005\",\"nombre\":\"Spa\",\"precio\":10000}")).andExpect(status().isForbidden());
    }
    @Test @WithMockUser(roles="CLIENTE") void clienteNoCostos() throws Exception {
        mvc.perform(get("/api/v1/costos")).andExpect(status().isForbidden());
    }
    @Test @WithMockUser(roles="LIMPIEZA") void limpiezaNoResuelveNovedad() throws Exception {
        mvc.perform(put("/api/v1/novedades/1/resolver")).andExpect(status().isForbidden());
    }
    @Test @WithMockUser(roles="ADMIN") void habitacionCrud() throws Exception {
        Habitacion h=new Habitacion(); h.codigo="HAB081"; h.nombre="Doble";
        when(habitaciones.obtener("HAB081")).thenReturn(h);
        when(habitaciones.crear(any())).thenReturn(h);
        when(habitaciones.actualizar(eq("HAB081"),any())).thenReturn(h);
        String body="{\"codigo\":\"HAB081\",\"clave\":\"doble-81\",\"nombre\":\"Doble\",\"capacidad\":2,\"precio\":85000}";
        mvc.perform(get("/api/v1/habitaciones")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/habitaciones/HAB081")).andExpect(status().isOk()).andExpect(jsonPath("$.codigo").value("HAB081"));
        mvc.perform(post("/api/v1/habitaciones").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated());
        mvc.perform(put("/api/v1/habitaciones/HAB081").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
        mvc.perform(delete("/api/v1/habitaciones/HAB081")).andExpect(status().isNoContent());
        verify(habitaciones).eliminar("HAB081");
    }
    @Test @WithMockUser(roles="ADMIN") void servicioCrud() throws Exception {
        Servicio s=new Servicio(); s.codigo="SE005"; s.nombre="Spa";
        when(servicios.obtener("SE005")).thenReturn(s);
        when(servicios.crear(any())).thenReturn(s);
        when(servicios.actualizar(eq("SE005"),any())).thenReturn(s);
        String body="{\"codigo\":\"SE005\",\"nombre\":\"Spa\",\"precio\":15000}";
        mvc.perform(get("/api/v1/servicios/SE005")).andExpect(status().isOk()).andExpect(jsonPath("$.codigo").value("SE005"));
        mvc.perform(post("/api/v1/servicios").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated());
        mvc.perform(put("/api/v1/servicios/SE005").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
        mvc.perform(delete("/api/v1/servicios/SE005")).andExpect(status().isNoContent());
        verify(servicios).eliminar("SE005");
    }
    @Test @WithMockUser(roles="ADMIN") void costoCrud() throws Exception {
        Costo c=new Costo(); c.id=1L; c.monto=10000;
        when(costos.obtener(1L)).thenReturn(c);
        when(costos.crear(any(),any())).thenReturn(c);
        when(costos.actualizar(eq(1L),any())).thenReturn(c);
        String body="{\"categoria\":\"Agua\",\"descripcion\":\"Cuenta mensual\",\"monto\":10000,\"fecha\":\"2026-01-01\"}";
        mvc.perform(get("/api/v1/costos")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/costos/1")).andExpect(status().isOk()).andExpect(jsonPath("$.monto").value(10000));
        mvc.perform(get("/api/v1/costos/categorias")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/costos/resumen")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/costos").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated());
        mvc.perform(put("/api/v1/costos/1").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
        mvc.perform(delete("/api/v1/costos/1")).andExpect(status().isNoContent());
        verify(costos).eliminar(1L);
    }
    @Test @WithMockUser(roles="CLIENTE") void reservaCrud() throws Exception {
        Reserva r=new Reserva(); r.codigo="DT-000001";
        when(hotel.buscar(eq(r.codigo),any())).thenReturn(r);
        when(hotel.crear(any(),any())).thenReturn(r);
        when(hotel.editar(eq(r.codigo),any(),any())).thenReturn(r);
        when(hotel.cancelar(eq(r.codigo),any())).thenReturn(r);
        String body="{\"habitacion\":\"HAB001\",\"huespedes\":2,\"entrada\":\"2030-01-01\",\"salida\":\"2030-01-02\"}";
        mvc.perform(get("/api/v1/reservas")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/reservas/DT-000001")).andExpect(status().isOk()).andExpect(jsonPath("$.codigo").value(r.codigo));
        mvc.perform(post("/api/v1/reservas").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isCreated());
        mvc.perform(put("/api/v1/reservas/DT-000001").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk());
        mvc.perform(delete("/api/v1/reservas/DT-000001")).andExpect(status().isOk());
        mvc.perform(put("/api/v1/reservas/DT-000001/servicios").contentType(MediaType.APPLICATION_JSON).content("[]")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/reservas/DT-000001/pagos")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/reservas/DT-000001/pagos")).andExpect(status().isCreated());
    }
    @Test @WithMockUser(roles="ADMIN") void operaciones() throws Exception {
        mvc.perform(put("/api/v1/reservas/DT-000001/estado/confirmar")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/limpieza")).andExpect(status().isOk());
        mvc.perform(put("/api/v1/limpieza/HAB001").contentType(MediaType.APPLICATION_JSON).content("{\"persona\":\"limpieza@test.cl\",\"estado\":\"En limpieza\"}")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/alertas")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/reportes")).andExpect(status().isOk());
        mvc.perform(get("/api/v1/novedades")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/novedades").contentType(MediaType.APPLICATION_JSON).content("{\"habitacion\":\"HAB001\",\"descripcion\":\"Toalla dañada\"}")).andExpect(status().isCreated());
        mvc.perform(put("/api/v1/novedades/1/resolver")).andExpect(status().isOk());
        for(String ruta:List.of("habitaciones","reservas","finanzas","limpieza","novedades")) mvc.perform(get("/api/v1/reportes/"+ruta)).andExpect(status().isOk());
    }
}
