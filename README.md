# Hotel Descanso Total

## Examen Transversal — Desarrollo Fullstack II

Proyecto académico desarrollado para la carrera de Ingeniería en Informática de Duoc UC.

## Descripción del proyecto

Descanso Total es una plataforma web de gestión hotelera orientada a un hotel de cuatro estrellas ubicado en Viña del Mar, Chile.

El sistema permite administrar reservas, habitaciones, huéspedes, servicios adicionales, pagos, devoluciones, personal, limpieza, costos operacionales y reportes administrativos.

Su objetivo es digitalizar los procesos del hotel, reducir errores administrativos y mejorar la experiencia de los huéspedes.

## Tecnologías utilizadas

### Frontend

- React
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Bootstrap Icons
- Vite
- Vitest

### Backend

- Java 21
- Spring Boot
- Spring Cloud Gateway
- Spring Security
- Spring Data JPA
- Hibernate
- Maven
- JWT
- BCrypt
- Swagger / OpenAPI
- JUnit
- JaCoCo

### Base de datos

- MySQL 8

## Arquitectura del sistema

El sistema utiliza una arquitectura de microservicios con separación de responsabilidades y bases de datos independientes por dominio.

```mermaid
flowchart TD
    A[Frontend React - 5173] --> B[API Gateway - 8080]
    B --> C[Microservicio Usuarios - 8081]
    B --> D[Microservicio Hotel - 8082]
    C --> E[(descanso_usuarios)]
    D --> F[(descanso_hotel)]
```

El frontend consume las API REST mediante el Gateway, utilizando rutas que funcionan como máscaras de los microservicios internos.

## Funcionalidades por rol

### Cliente

- Registro e inicio de sesión.
- Consulta y actualización del perfil.
- Consulta de disponibilidad.
- Selección de habitaciones por categoría.
- Registro de reservas.
- Precarga de datos personales.
- Consulta de reservas propias.
- Contratación de servicios adicionales.
- Pago simulado.
- Cancelación de reservas.
- Devolución simulada cuando corresponde.

### Recepción

- Gestión de reservas.
- Registro de huéspedes.
- Confirmación y cancelación de reservas.
- Check-in y check-out.
- Gestión de pagos y servicios adicionales.
- Consulta del estado de habitaciones.
- Asignación de tareas de limpieza.
- Consulta y resolución de novedades.

### Limpieza

- Consulta de habitaciones asignadas.
- Actualización del estado de limpieza.
- Registro de novedades.

### Administrador

- Gestión de usuarios del sistema.
- CRUD de habitaciones.
- CRUD de servicios adicionales.
- Gestión de reservas.
- CRUD de costos operacionales.
- Supervisión de limpieza.
- Reportes de ocupación.
- Reportes de ingresos y devoluciones.
- Reportes de costos.
- Consulta de novedades.

## Seguridad

- Autenticación mediante JWT.
- Contraseñas protegidas mediante BCrypt.
- Autorización basada en roles.
- Protección de rutas del frontend.
- Validación de permisos en el backend.
- Renovación de sesión mediante cookies HttpOnly.
- Validación de datos personales.
- Validación de RUT mediante módulo 11.
- Configuración privada de credenciales.

## Ejecución local

| Componente | Puerto |
|---|---:|
| Frontend | 5173 |
| API Gateway | 8080 |
| Microservicio Usuarios | 8081 |
| Microservicio Hotel | 8082 |
| MySQL | 3306 |

Para instalar, configurar y ejecutar el proyecto, consultar:

- [Documentación del Backend](Descanso-Total-Backend/Descanso-Total-Backend/README.md)
- [Documentación del Frontend](Descanso-Total-Frontend/Descanso-Total-Frontend/README.md)

## Documentación del proyecto

El repositorio incluye documentación de requisitos, integración, APIs y manual de usuario correspondiente a las etapas anteriores del desarrollo.

La documentación del examen transversal se encuentra en actualización.

## Alcance y limitaciones

- Implementación académica con ejecución local.
- Los pagos y devoluciones son simulados.
- No existe integración con una pasarela de pago real.
- No se emiten documentos tributarios electrónicos.
- Las fotografías del hotel y las habitaciones son ilustrativas.
- Las pruebas finales de integración y cobertura se encuentran en proceso.

## Institución

Duoc UC

Ingeniería en Informática

Desarrollo Fullstack II — Examen Transversal 2026