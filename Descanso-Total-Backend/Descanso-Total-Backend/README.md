# Hotel Descanso Total — Backend

## Examen Transversal

Backend desarrollado con Java y Spring Boot mediante una arquitectura de microservicios, API REST y persistencia relacional en MySQL.

## Estructura

```text
Descanso-Total-Backend/
├── api-gateway/
├── microservicio-usuarios/
├── microservicio-hotel/
├── database/
└── README.md
```

Los microservicios mantienen una separación de responsabilidades mediante las capas Controller, Service, Repository y Model.

## Componentes

### API Gateway

Puerto: 8080.

Responsable del enrutamiento de las solicitudes provenientes del frontend hacia los microservicios correspondientes.

Utiliza RewritePath para definir máscaras de acceso y conservar los identificadores y subrutas de las API.

| Ruta pública | Ruta interna |
|---|---|
| /api/v1/acceso/** | /api/v1/auth/** |
| /api/v1/personal/** | /api/v1/usuarios/** |
| /api/v1/servicios/** | /api/v1/** |

### Microservicio Usuarios

Puerto: 8081.

Base de datos: descanso_usuarios.

Responsabilidades:

- Autenticación de usuarios.
- Registro de clientes.
- Generación y validación de JWT.
- Renovación y cierre de sesión.
- Consulta y actualización de perfiles.
- Cambio de contraseña.
- Gestión de usuarios administrativos.
- Consulta del personal de limpieza.
- Validación de datos personales.

Roles disponibles:

- ADMIN
- RECEPCION
- LIMPIEZA
- CLIENTE

### Microservicio Hotel

Puerto: 8082.

Base de datos: descanso_hotel.

Responsabilidades:

- Catálogo de habitaciones.
- Consulta de disponibilidad.
- Gestión de reservas.
- Validación de fechas y capacidad.
- Prevención de reservas superpuestas.
- Confirmación y cancelación.
- Check-in y check-out.
- Servicios adicionales.
- Pagos y devoluciones simulados.
- Gestión de limpieza.
- Registro y resolución de novedades.
- Gestión de costos operacionales.
- Reportes administrativos.

## Requisitos

- Java JDK 21.
- MySQL Server 8.
- Maven o Maven Wrapper.
- Visual Studio Code u otro editor compatible.

Las versiones de Spring Boot y Spring Cloud se encuentran definidas en el archivo pom.xml de cada módulo.

## Configuración de MySQL

Crear las siguientes bases de datos:

```sql
CREATE DATABASE IF NOT EXISTS descanso_usuarios
CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS descanso_hotel
CHARACTER SET utf8mb4;
```

También se puede utilizar el script de creación de bases de datos incluido en database/.

Configurar los archivos application-local.properties de ambos microservicios utilizando los archivos .example correspondientes como referencia.

Ejemplo de configuración del microservicio Usuarios:

```properties
spring.datasource.url=jdbc:mysql://127.0.0.1:3306/descanso_usuarios
spring.datasource.username=USUARIO_MYSQL
spring.datasource.password=CONTRASENA_MYSQL
app.jwt.secret=SECRETO_PRIVADO_COMPARTIDO
```

Para el microservicio Hotel se utiliza la base descanso_hotel.

Ambos servicios deben compartir el mismo secreto JWT.

Hibernate utiliza la estrategia update para actualizar el esquema de las bases de datos durante el desarrollo local.

Los archivos privados de configuración no deben subirse a GitHub.

La carga de datos iniciales debe realizarse de acuerdo con la configuración de inicialización y los scripts del proyecto, evitando duplicar habitaciones o usuarios existentes.

## Ejecución

Abrir tres terminales independientes desde Visual Studio Code.

Terminal 1:

```powershell
cd microservicio-usuarios
.\mvnw.cmd spring-boot:run
```

Terminal 2:

```powershell
cd microservicio-hotel
.\mvnw.cmd spring-boot:run
```

Terminal 3:

```powershell
cd api-gateway
.\mvnw.cmd spring-boot:run
```

Cada terminal debe comenzar desde la carpeta raíz del backend.

Comprobar que los tres módulos se encuentran iniciados antes de ejecutar el frontend.

## Cuentas de demostración

| Correo | Rol |
|---|---|
| admin@descanso.test | ADMIN |
| recepcion@descanso.test | RECEPCION |
| limpieza@descanso.test | LIMPIEZA |
| cliente@descanso.test | CLIENTE |

Las contraseñas se configuran de forma privada mediante la configuración local del proyecto.

## API REST

Las operaciones utilizan los métodos HTTP:

- GET: consulta de información.
- POST: creación de registros.
- PUT: actualización de registros.
- DELETE: eliminación o cancelación según las reglas de negocio.

Los CRUD de usuarios, habitaciones, servicios adicionales y costos cuentan con operaciones de consulta, creación, actualización y eliminación sujetas a las restricciones correspondientes.

Las reservas utilizan cancelación lógica para mantener su historial.

## Seguridad

- Spring Security.
- JWT firmado mediante HS256.
- Contraseñas protegidas mediante BCrypt.
- Sesiones de acceso sin estado.
- Renovación de tokens.
- Cookies HttpOnly.
- Autorización mediante roles.
- Validaciones de entrada.
- Acceso restringido a reservas propias para clientes.

Los datos personales no se incluyen en el contenido del JWT.

## Swagger

Microservicio Usuarios:

http://127.0.0.1:8081/swagger-ui/index.html

Microservicio Hotel:

http://127.0.0.1:8082/swagger-ui/index.html

## Pruebas

Ejecutar desde el módulo correspondiente:

```powershell
.\mvnw.cmd clean compile
.\mvnw.cmd test
```

Se han realizado comprobaciones manuales de autenticación, reservas, disponibilidad, catálogo y perfiles.

La ejecución completa de las pruebas automatizadas y de integración del examen transversal se encuentra pendiente de consolidación.

## Limitaciones

- Los pagos y devoluciones son simulados.
- No existe integración con sistemas tributarios ni bancarios.
- Las alertas se consultan desde el frontend.
- No se envían correos ni notificaciones externas.
- El despliegue corresponde a un entorno académico local.

Para producción se requiere HTTPS, gestión externa de secretos, revisión de seguridad y pruebas adicionales.