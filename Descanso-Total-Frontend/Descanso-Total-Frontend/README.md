# Hotel Descanso Total — Frontend

## Examen Transversal

Aplicación web desarrollada con React, JavaScript y Bootstrap para la gestión hotelera de Descanso Total.

El proyecto conserva la organización de páginas y componentes utilizada en las evaluaciones anteriores, incorporando integración con microservicios, nuevas funcionalidades y una identidad visual corporativa.

## Tecnologías

- React
- JavaScript
- HTML5
- CSS3
- Bootstrap
- Bootstrap Icons
- Vite
- Vitest

## Estructura del proyecto

```text
Descanso-Total-Frontend/
├── public/
│   ├── images/
│   └── styles/
│       ├── LandingPage-estilos.css
│       ├── Cuenta-estilos.css
│       └── Estilos RF01 a RF10
├── src/
│   ├── components/
│   ├── data/
│   ├── pages/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── index.jsx
│   ├── hotel-theme.css
│   └── styles-reserva.css
├── package.json
├── package-lock.json
└── README.md
```

## Responsabilidades

| Carpeta | Descripción |
|---|---|
| components | Componentes reutilizables y navegación |
| data | Funciones y datos de referencia de etapas anteriores |
| pages | Pantallas del sistema |
| routes | Permisos y acceso según roles |
| services | Comunicación con la API REST |
| utils | Validaciones y funciones reutilizables |
| public/images | Recursos gráficos |
| public/styles | Hojas de estilos específicas |

## Pantallas del sistema

| Archivo | Funcionalidad |
|---|---|
| Page0.jsx | Contacto |
| Page1.jsx | Inicio |
| Page2.jsx | Nosotros |
| Page3.jsx | RF01 - Disponibilidad |
| Page4.jsx | RF02 - Registrar reserva |
| Page5.jsx | RF03 - Estado de reserva |
| Page6.jsx | RF04 - Servicios adicionales |
| Page7.jsx | RF05 - Cancelar reserva |
| Page8.jsx | RF06 - Gestionar reservas |
| Page9.jsx | RF07 - Check-in |
| Page10.jsx | RF08 - Gestionar limpieza |
| Page11.jsx | RF09 - Check-out y cobro |
| Page12.jsx | RF10 - Reportes |
| Page13.jsx | Registro de clientes |
| Page14.jsx | Mi cuenta |
| Page15.jsx | Mis reservas |
| Page16.jsx | Gestión de usuarios |
| Page17.jsx | Gestión de habitaciones |
| Page18.jsx | Gestión de servicios |
| Page19.jsx | Gestión de costos |

## Identidad visual

La interfaz utiliza una identidad corporativa inspirada en un hotel costero de cuatro estrellas.

| Color | Código |
|---|---|
| Azul marino | #082B4C |
| Azul secundario | #163D63 |
| Dorado | #D4A64E |
| Dorado de botones | #96702F |
| Crema | #F8F5F0 |

Los estilos globales se encuentran en src/ y los estilos específicos de las pantallas en public/styles/.

Las fotografías de habitaciones son recursos ilustrativos.

## Categorías de habitaciones

- Habitación Simple.
- Habitación Doble.
- Habitación Superior.
- Suite Ejecutiva.
- Suite Presidencial.

El cliente selecciona una categoría de habitación, mientras que el personal puede seleccionar habitaciones individuales.

La disponibilidad y los precios se consultan mediante la API del backend.

## Instalación

Requisitos:

- Node.js 22.
- npm.
- Backend configurado y ejecutándose.

Instalar dependencias:

```powershell
npm ci
```

Iniciar el proyecto:

```powershell
npm run dev
```

Abrir:

http://127.0.0.1:5173

## Integración con el backend

El frontend consume los servicios mediante el API Gateway en el puerto 8080.

Vite utiliza un proxy para las solicitudes /api.

Las peticiones HTTP se centralizan en src/services/api.js.

El frontend no realiza conexiones directas con MySQL.

## Seguridad

- Inicio de sesión mediante JWT.
- Token de acceso almacenado en memoria.
- Restauración de sesión mediante cookie HttpOnly.
- Protección de rutas según el rol.
- Validación de formularios.
- Validación de RUT mediante módulo 11.
- Precarga de datos personales desde el perfil autenticado.

Las validaciones del frontend complementan las validaciones del backend.

## Compilación

```powershell
npm run build
```

La compilación genera la carpeta dist/.

## Pruebas

```powershell
npm run test
npm run test:coverage
```

Las pruebas automatizadas y su cobertura deben verificarse nuevamente para la versión del examen transversal.

## Alcance

- Aplicación académica ejecutada localmente.
- Pagos y devoluciones simulados.
- Formulario de contacto sin envío efectivo de correos.
- Integración con microservicios y base de datos MySQL.
- Diseño adaptable mediante Bootstrap y CSS.