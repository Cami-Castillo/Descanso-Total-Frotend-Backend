
package cl.duoc.descanso.config;

import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.nimbusds.jose.jwk.source.ImmutableSecret;

import java.nio.charset.StandardCharsets;

import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;

@Configuration
@EnableMethodSecurity
@SecurityScheme(
        name = "bearerAuth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT"
)
public class SecurityConfig {

    // Generar la clave secreta del JWT

    @Bean
    SecretKeySpec key(@Value("${app.jwt.secret}") String secret) {

        if (secret.getBytes(StandardCharsets.UTF_8).length < 32) {

            throw new IllegalArgumentException(
                    "JWT_SECRET requiere 32 bytes como mínimo");
        }

        return new SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8),
                "HmacSHA256");
    }

    // Validar los tokens JWT

    @Bean
    JwtDecoder decoder(SecretKeySpec key) {

        var d = NimbusJwtDecoder.withSecretKey(key).build();

        d.setJwtValidator(
                JwtValidators.createDefaultWithIssuer(
                        "descanso-total"));

        return d;
    }

    // Generar los tokens JWT

    @Bean
    JwtEncoder encoder(SecretKeySpec key) {

        return new NimbusJwtEncoder(
                new ImmutableSecret<>(key));
    }

    // Encriptar contraseñas mediante BCrypt

    @Bean
    PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder();
    }

    // Configuración de seguridad

    @Bean
    SecurityFilterChain security(HttpSecurity http)
            throws Exception {

        var roles = new JwtGrantedAuthoritiesConverter();

        roles.setAuthoritiesClaimName("roles");
        roles.setAuthorityPrefix("ROLE_");

        var converter = new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(roles);

        return http

                .csrf(c -> c.disable())

                .sessionManagement(s ->
                        s.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(a -> a

                        // Bloquear el registro de cuentas

                        .requestMatchers(
                                "/api/v1/auth/registro"
                        ).denyAll()

                        // Permitir autenticación y Swagger

                        .requestMatchers(
                                "/api/v1/auth/login",
                                "/api/v1/auth/refresh",
                                "/api/v1/auth/logout",
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // Proteger las demás solicitudes

                        .anyRequest().authenticated()
                )

                .oauth2ResourceServer(o ->
                        o.jwt(j ->
                                j.jwtAuthenticationConverter(
                                        converter)))

                .build();
    }
}
