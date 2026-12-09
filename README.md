# Reporte ciudadano de problemas urbanos

Aplicación móvil para que los ciudadanos reporten problemas de su ciudad (baches, alumbrado, fugas de agua, basura…) con **foto y ubicación**, y den seguimiento a su atención. Un **administrador** revisa los reportes, cambia su estado con un comentario y gestiona las categorías.

Proyecto final de **Programación de Dispositivos Móviles** (01_J-305) – Universidad Autónoma de Occidente, Unidad Regional Culiacán.

| Integrante | Matrícula | Responsabilidad principal |
|---|---|---|
| Katherine Yamileth Samano Navarro | 24040290 | App móvil: interfaz, navegación y administración |
| Joseph Manuel Molina Núñez | 24040416 | API: autenticación, reportes e imágenes |

## Estructura del repositorio

```
reportes-ciudadanos/
├── reportes-api/   Backend: ASP.NET Core 8 Web API + EF Core + SQL Server
├── reportes-app/   App móvil: React Native + Expo SDK 58 (TypeScript)
└── database/       Script SQL de la base de datos (ReportesDb.sql)
```

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Backend | ASP.NET Core 8, Entity Framework Core 8, SQL Server, JWT, BCrypt, FluentValidation, Swagger |
| App | React Native, Expo SDK 58, TypeScript, React Navigation 7, Zustand, Axios, React Hook Form + Zod, react-native-maps, expo-image-picker, expo-location, expo-secure-store |
| Herramientas | Visual Studio 2026 (backend), VS Code (app), Android Studio (emulador), Postman, SSMS, GitHub |

## Funcionalidades

**Ciudadano**
- Registro e inicio de sesión (token JWT guardado de forma segura).
- Crear un reporte con categoría, foto (cámara o galería, comprimida antes de subirla), ubicación del GPS ajustable en el mapa, título y descripción.
- Ver sus reportes con filtros por categoría y estado, el detalle con la línea de tiempo y los comentarios del administrador.
- Editar o eliminar un reporte mientras siga **Pendiente**.
- Mapa con los reportes como pines de colores según su estado.

**Administrador**
- Estadísticas por estado y por categoría.
- Todos los reportes con filtros y paginación.
- Cambiar el estado de un reporte con un comentario (queda en el historial).
- Crear, editar y desactivar categorías.

## Cómo correrlo

1. **Base de datos y API** → ver [`reportes-api/README.md`](reportes-api/README.md).
2. **App móvil** → ver [`reportes-app/README.md`](reportes-app/README.md).

Orden recomendado: primero la API, luego el emulador de Android y al final `npx expo start`.

## Cuentas de prueba

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@reportes.local | la definida en `AdminSeed:Password` (user-secrets) |
| Ciudadano | maria@test.com | Prueba123 |
| Ciudadano | pedro@test.com | Prueba123 |

Las cuentas de ciudadano se crean desde la app o con `POST /api/auth/register`.

## Flujo de trabajo con Git

- `main`: versión estable de cada entrega semanal.
- `develop`: integración.
- `feature/*`: una rama por funcionalidad; se integran a `develop` con Pull Request.