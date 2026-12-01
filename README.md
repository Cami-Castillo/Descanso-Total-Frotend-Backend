# 🏨 Hotel Descanso Total

## Evaluación Parcial 3 – Desarrollo Fullstack II

Sistema web para la gestión de reservas y procesos operativos del Hotel Descanso Total, desarrollado mediante una arquitectura de microservicios, integrando frontend, backend, base de datos relacional y seguridad basada en roles.

### 👥 Integrantes

- Camila Castillo
- Rubén Espejo
- Benjamín Romero

**Institución:** Duoc UC  
**Asignatura:** Desarrollo Fullstack II – DSY1104  
**Año:** 2026

## 🛠️ Tecnologías utilizadas

| Frontend | Backend | Herramientas |
|---|---|---|
| React | Java 21 | GitHub |
| Vite | Spring Boot 3.4.5 | Swagger |
| Bootstrap | Spring Data JPA | Visual Studio Code |
| JavaScript | Spring Security | Vitest |
| HTML y CSS | Spring Cloud Gateway | MySQL 8.0.46 |

## 📐 Arquitectura del sistema

```text
Frontend React (5173)
         |
         v
API Gateway (8080)
         |
         +-----------------------+
         |                       |
         v                       v
Microservicio Usuarios    Microservicio Hotel
       (8081)                  (8082)
         |                       |
         v                       v
 MySQL Usuarios            MySQL Hotel
```

## 📋 Funcionalidades

| Código | Requisito funcional |
|---|---|
| RF01 | Consultar disponibilidad de habitaciones |
| RF02 | Registrar reserva |
| RF03 | Consultar y modificar reserva |
| RF04 | Solicitar servicios adicionales |
| RF05 | Cancelar reserva |
| RF06 | Gestionar reservas |
| RF07 | Realizar check-in |
| RF08 | Gestionar limpieza |
| RF09 | Realizar check-out y cobro |
| RF10 | Consultar reportes |

## 🔐 Seguridad y autenticación

- Autenticación mediante JWT.
- Control de acceso basado en roles.
- Persistencia de sesión mediante refresh token.
- Contraseñas protegidas mediante BCrypt.
- Restricción de rutas en el frontend.
- Validación de permisos en el backend.
- Acceso público del huésped mediante código de reserva y clave privada.

### Roles del sistema

| Rol | Funciones |
|---|---|
| Administrador | Gestión general y reportes |
| Recepción | Reservas, check-in, check-out y limpieza |
| Limpieza | Gestión de limpieza de habitaciones |
| Huésped | Operaciones públicas relacionadas con su reserva |

## 🗄️ Base de datos

El sistema utiliza MySQL como motor de persistencia relacional.

**Base de datos descanso_usuarios:**

- usuario

**Base de datos descanso_hotel:**

- habitacion
- reserva
- reserva_servicios
- servicio

Las tablas se generan mediante Hibernate y Spring Data JPA.

## 🚀 Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/Cami-Castillo/Descanso-Total-Frotend-Backend.git
```

### 2. Crear las bases de datos

```sql
CREATE DATABASE IF NOT EXISTS descanso_usuarios;
CREATE DATABASE IF NOT EXISTS descanso_hotel;
```

### 3. Configurar el backend

En cada microservicio, utilizar el archivo `application-local.properties.example` como referencia para crear `application-local.properties`.

Configurar las credenciales de MySQL, la contraseña de demostración y un secreto JWT compartido entre ambos microservicios.

Las credenciales privadas no se incluyen en el repositorio.

### 4. Ejecutar los microservicios

Abrir una terminal independiente en cada proyecto:

- microservicio-usuarios
- microservicio-hotel
- api-gateway

Ejecutar en cada terminal:

```powershell
.\mvnw.cmd spring-boot:run
```

### 5. Ejecutar el frontend

Desde la carpeta del proyecto frontend:

```bash
npm install
npm run dev
```

Acceder a la aplicación mediante:

http://localhost:5173

## 📡 Documentación de API REST

Los microservicios cuentan con documentación Swagger.

| Microservicio | URL |
|---|---|
| Usuarios | http://localhost:8081/swagger-ui/index.html |
| Hotel | http://localhost:8082/swagger-ui/index.html |
| API Gateway | http://localhost:8080 |

Se documentaron 22 endpoints REST, incluyendo operaciones CRUD, autenticación y gestión hotelera.

## 🧪 Pruebas y validación

### Pruebas unitarias con Vitest

```bash
npm run test
npm run coverage
```

| Indicador | Resultado |
|---|---:|
| Archivos de pruebas aprobados | 6 |
| Pruebas ejecutadas | 33 |
| Pruebas aprobadas | 33 |
| Pruebas fallidas | 0 |
| Cobertura de sentencias | 31,73% |
| Cobertura de ramas | 68,78% |
| Cobertura de funciones | 66,17% |
| Cobertura de líneas | 31,73% |

### Pruebas de endpoints con Swagger

| Operación | HTTP obtenido | Resultado |
|---|---|---|
| Autenticación | 200 | Aprobada |
| Consultar habitaciones | 200 | Aprobada |
| Crear reserva | 201 | Aprobada |
| Consultar reserva | 200 | Aprobada |
| Modificar reserva | 200 | Aprobada |
| Cancelar reserva | 200 | Aprobada |
| Acceso sin autenticación | 401 | Aprobada |
| Consultar limpieza | 200 | Aprobada |
| Reportes como administrador | 200 | Aprobada |
| Reportes sin permisos | 403 | Aprobada |

**Resultado: 10 de 10 pruebas planificadas aprobadas.**

## 📚 Documentación del proyecto

- [Especificación de Requisitos de Software (ERS)](ERS_Descanso_Total_EV3_Final.docx)
- [Anexo 2 – Documentación APIs e Integración](Anexo_2_Integracion_EV3_Final.docx)
- [Anexo 3 – Documentación de APIs](Anexo_3_APIs_EV3_Final.xlsx)
- [Anexo 4 – Manual de usuario](Anexo_4_Manual_EV3_Final.docx)

---

Proyecto académico desarrollado para la asignatura Desarrollo Fullstack II de Duoc UC, 2026.
