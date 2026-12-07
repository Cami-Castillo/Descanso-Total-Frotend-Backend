package cl.duoc.descanso.config;

import cl.duoc.descanso.service.AuthService;
import cl.duoc.descanso.repository.UsuarioRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DatosIniciales {

    @Bean
    CommandLineRunner seed(
            UsuarioRepository repo,
            AuthService service,
            @Value("${app.demo.password:}") String password) {

        return args -> {

            if (password == null || password.length() < 8) {
                return;
            }

            String[][] users = {
                {"admin@descanso.test", "Administrador", "ADMIN"},
                {"recepcion@descanso.test", "Recepción", "RECEPCION"},
                {"limpieza@descanso.test", "Camarera", "LIMPIEZA"},
                {"cliente@descanso.test", "Cliente", "CLIENTE"}
            };

            for (var u : users) {
                if (!repo.existsById(u[0])) {
                    service.crear(u[0], u[1], password, u[2]);
                }
            }
        };
    }
}