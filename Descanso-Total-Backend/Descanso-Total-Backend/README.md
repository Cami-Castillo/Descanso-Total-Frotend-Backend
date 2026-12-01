# Descanso Total EV3 — Backend (revisión 3.1)
Dos microservicios Java 21 con Spring Boot 3.4.5, y Gateway WebMVC con las versiones del ejemplo de clase (Boot 4.1.2, Cloud 2025.1.4). Cada proyecto tiene su pom.xml, application.properties y Maven Wrapper. No se necesita script PowerShell ni configurar variables en cada consola.

## Inicio manual desde VS Code
Abrir tres terminales independientes, ubicadas en las carpetas indicadas. En cada una ejecutar ` .\mvnw.cmd spring-boot:run ` (sin espacios inicial/final). También funciona `mvn spring-boot:run` si Maven está en PATH.
1. microservicio-usuarios (8081)
2. microservicio-hotel (8082)
3. api-gateway (8080)
Esperar el mensaje Started antes de probar. El ZIP contiene archivos application-local.properties privados, ignorados por Git; comparten un secreto aleatorio generado para esta copia. No subirlos. Para una copia desde GitHub, copiar cada .example a application-local.properties y configurar el mismo secreto aleatorio en ambos. Contraseña inicial demo: Descanso2026! (solo local, cambiar antes de cualquier despliegue). Si ya existen usuarios en datos/, la contraseña no se modifica automáticamente.

## Base de datos
H2 persistente por defecto para pruebas locales. Para entrega MySQL: ejecutar database/crear_bases_mysql.sql, configurar spring.datasource.url, username y password en application-local.properties de cada servicio (ver .example). Hibernate crea las tablas. No publicar credenciales ni datos.

## Gateway
application.properties usa el mismo prefijo WebMVC del ejemplo de clases. RewritePath conserva identificadores y subrutas CRUD; /api/v1/acceso/** se transforma en /api/v1/auth/** y /api/v1/servicios/** en /api/v1/**. Se mantiene el contrato público del frontend. No es cifrado. Los servicios validan JWT y roles.
Swagger: http://127.0.0.1:8081/swagger-ui/index.html y http://127.0.0.1:8082/swagger-ui/index.html. Cuentas: admin@descanso.test, recepcion@descanso.test, limpieza@descanso.test, huesped@descanso.test.
Pruebas: .\mvnw.cmd test en microservicio-hotel; python pruebas/integracion.py desde la raíz backend con servicios activos. HTTPS y secretos externos obligatorios para producción; esta copia es académica local.

## Límites de esta entrega
No se ha compilado/ejecutado Maven en el entorno de generación; verificar primero. H2 es modo de desarrollo, no sustituye evidencia MySQL. Facturación es cálculo académico, no DTE ni pago real. Alertas se consultan automáticamente cada 15 s en RF06, no se envían notificaciones externas; reportes de costos/eficiencia no implementados. Los servicios usan bases separadas por dominio. No hay CRUD de usuarios ni catálogo; CRUD de reservas usa cancelación lógica. Jefe de recepción se asimila a recepción; eventos fuera de alcance RF01–RF10. Revisar concurrencia y permisos antes de producción.
