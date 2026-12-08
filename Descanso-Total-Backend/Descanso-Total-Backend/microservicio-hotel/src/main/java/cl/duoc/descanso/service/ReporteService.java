package cl.duoc.descanso.service;

import cl.duoc.descanso.model.Habitacion;
import cl.duoc.descanso.model.Reserva;
import cl.duoc.descanso.model.Pago;
import cl.duoc.descanso.model.Novedad;

import cl.duoc.descanso.repository.HabitacionRepository;
import cl.duoc.descanso.repository.ReservaRepository;
import cl.duoc.descanso.repository.PagoRepository;
import cl.duoc.descanso.repository.NovedadRepository;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ReporteService {

    private final HabitacionRepository habitaciones;
    private final ReservaRepository reservas;
    private final PagoRepository pagos;
    private final NovedadRepository novedades;

    public ReporteService(
            HabitacionRepository habitaciones,
            ReservaRepository reservas,
            PagoRepository pagos,
            NovedadRepository novedades) {

        this.habitaciones = habitaciones;
        this.reservas = reservas;
        this.pagos = pagos;
        this.novedades = novedades;
    }

    public Map<String, Object> resumen() {

        Map<String, Object> reporte = new LinkedHashMap<>();

        reporte.put("habitaciones", reporteHabitaciones());
        reporte.put("reservas", reporteReservas());
        reporte.put("finanzas", reporteFinanzas());
        reporte.put("limpieza", reporteLimpieza());
        reporte.put("novedades", reporteNovedades());

        return reporte;
    }

    public Map<String, Object> reporteHabitaciones() {

        List<Habitacion> lista = habitaciones.findAll();

        long total = lista.size();

        long disponibles = lista.stream()
                .filter(h -> "Disponible".equals(h.estado))
                .count();

        long ocupadas = lista.stream()
                .filter(h -> "Ocupada".equals(h.estado))
                .count();

        long enLimpieza = lista.stream()
                .filter(h -> "En limpieza".equals(h.estado))
                .count();

        double ocupacion = total == 0
                ? 0
                : ocupadas * 100.0 / total;

        Map<String, Object> resultado = new LinkedHashMap<>();

        resultado.put("total", total);
        resultado.put("disponibles", disponibles);
        resultado.put("ocupadas", ocupadas);
        resultado.put("enLimpieza", enLimpieza);
        resultado.put("porcentajeOcupacion",
                Math.round(ocupacion * 100.0) / 100.0);

        return resultado;
    }

    public Map<String, Object> reporteReservas() {

        List<Reserva> lista = reservas.findAll();

        Map<String, Object> resultado = new LinkedHashMap<>();

        resultado.put("total", lista.size());
        resultado.put("solicitadas", contarReservas(lista, "Solicitada"));
        resultado.put("confirmadas", contarReservas(lista, "Confirmada"));
        resultado.put("canceladas", contarReservas(lista, "Cancelada"));
        resultado.put("checkIn", contarReservas(lista, "Check-in"));
        resultado.put("checkOut", contarReservas(lista, "Check-out"));

        return resultado;
    }

    public Map<String, Object> reporteFinanzas() {

        List<Pago> lista = pagos.findAll();

        long ingresos = lista.stream()
                .filter(p -> "PAGO".equals(p.tipo))
                .mapToLong(p -> p.monto)
                .sum();

        long devoluciones = lista.stream()
                .filter(p -> "DEVOLUCION".equals(p.tipo))
                .mapToLong(p -> p.monto)
                .sum();

        long cantidadPagos = lista.stream()
                .filter(p -> "PAGO".equals(p.tipo))
                .count();

        long cantidadDevoluciones = lista.stream()
                .filter(p -> "DEVOLUCION".equals(p.tipo))
                .count();

        Map<String, Object> resultado = new LinkedHashMap<>();

        resultado.put("ingresos", ingresos);
        resultado.put("devoluciones", devoluciones);
        resultado.put("ingresosNetos", ingresos - devoluciones);
        resultado.put("cantidadPagos", cantidadPagos);
        resultado.put("cantidadDevoluciones", cantidadDevoluciones);

        return resultado;
    }

    public Map<String, Object> reporteLimpieza() {

        List<Habitacion> lista = habitaciones.findAll();

        long pendientes = lista.stream()
                .filter(h -> "Pendiente".equals(h.limpieza))
                .count();

        long enProceso = lista.stream()
                .filter(h -> "En limpieza".equals(h.limpieza))
                .count();

        long completadas = lista.stream()
                .filter(h -> "Completada".equals(h.limpieza))
                .count();

        Map<String, Object> resultado = new LinkedHashMap<>();

        resultado.put("pendientes", pendientes);
        resultado.put("enProceso", enProceso);
        resultado.put("completadas", completadas);

        return resultado;
    }

    public Map<String, Object> reporteNovedades() {

        List<Novedad> lista = novedades.findAll();

        long pendientes = lista.stream()
                .filter(n -> "Pendiente".equals(n.estado))
                .count();

        long resueltas = lista.stream()
                .filter(n -> "Resuelta".equals(n.estado))
                .count();

        Map<String, Object> resultado = new LinkedHashMap<>();

        resultado.put("total", lista.size());
        resultado.put("pendientes", pendientes);
        resultado.put("resueltas", resueltas);

        return resultado;
    }

    private long contarReservas(
            List<Reserva> lista,
            String estado) {

        return lista.stream()
                .filter(r -> estado.equals(r.estado))
                .count();
    }
}