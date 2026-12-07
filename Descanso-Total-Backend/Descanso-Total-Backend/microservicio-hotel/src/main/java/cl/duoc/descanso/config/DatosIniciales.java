package cl.duoc.descanso.config;

import cl.duoc.descanso.model.Habitacion;
import cl.duoc.descanso.model.Servicio;
import cl.duoc.descanso.repository.HabitacionRepository;
import cl.duoc.descanso.repository.ServicioRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.transaction.support.TransactionTemplate;

@Configuration
public class DatosIniciales {

    @Bean
    CommandLineRunner seed(
            HabitacionRepository habitaciones,
            ServicioRepository servicios,
            TransactionTemplate transaccion,
            @Value("${app.seed.enabled:false}") boolean habilitado) {

        return args -> {

            if (!habilitado) {
                return;
            }

            transaccion.executeWithoutResult(status -> {

                inicializarHabitaciones(habitaciones);
                inicializarServicios(servicios);

            });
        };
    }

    private void inicializarHabitaciones(
            HabitacionRepository habitaciones) {

        for (int numero = 1; numero <= 80; numero++) {

            String codigo = String.format("HAB%03d", numero);

            if (habitaciones.existsById(codigo)) {
                continue;
            }

            Habitacion habitacion = new Habitacion();

            habitacion.codigo = codigo;
            habitacion.estado = "Disponible";
            habitacion.persona = "";
            habitacion.limpieza = "Completada";

            if (numero == 1 || (numero >= 6 && numero <= 25)) {

                habitacion.clave = "simple-" + numero;
                habitacion.nombre = "Habitación Simple " + numero;
                habitacion.capacidad = 1;
                habitacion.precio = 65000;

            } else if (numero == 2 || (numero >= 26 && numero <= 50)) {

                habitacion.clave = "doble-" + numero;
                habitacion.nombre = "Habitación Doble " + numero;
                habitacion.capacidad = 2;
                habitacion.precio = 85000;

            } else if (numero == 3 || (numero >= 51 && numero <= 65)) {

                habitacion.clave = "superior-" + numero;
                habitacion.nombre = "Habitación Superior " + numero;
                habitacion.capacidad = 2;
                habitacion.precio = 120000;

            } else if (numero == 4 || (numero >= 66 && numero <= 75)) {

                habitacion.clave = "ejecutiva-" + numero;
                habitacion.nombre = "Suite Ejecutiva " + numero;
                habitacion.capacidad = 3;
                habitacion.precio = 180000;

            } else {

                habitacion.clave = "presidencial-" + numero;
                habitacion.nombre = "Suite Presidencial " + numero;
                habitacion.capacidad = 4;
                habitacion.precio = 350000;
            }

            habitaciones.save(habitacion);
        }
    }

    private void inicializarServicios(
            ServicioRepository servicios) {

        String[][] datos = {
            {"SE001", "Desayuno", "12000"},
            {"SE002", "Spa", "25000"},
            {"SE003", "Estacionamiento", "10000"},
            {"SE004", "Cena", "20000"}
        };

        for (String[] dato : datos) {

            if (servicios.existsById(dato[1])) {
                continue;
            }

            Servicio servicio = new Servicio();

            servicio.codigo = dato[0];
            servicio.nombre = dato[1];
            servicio.precio = Long.parseLong(dato[2]);

            servicios.save(servicio);
        }
    }
}