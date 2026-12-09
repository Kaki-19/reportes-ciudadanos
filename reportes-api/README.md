# Reportes API

API REST del sistema de reporte ciudadano. ASP.NET Core 8 + Entity Framework Core + SQL Server, organizada en tres capas: **Controllers → Services → Repositories**.

## Requisitos
- .NET 8 SDK (o un SDK más nuevo con el runtime de ASP.NET Core 8)
- SQL Server (Express, Developer o la instancia por defecto)
- Herramienta de EF: `dotnet tool install --global dotnet-ef --version 8.*`

## Primera vez

```powershell
cd ReportesApi

# 1) Claves (NO se suben al repositorio; quedan en user-secrets)
dotnet user-secrets set "Jwt:Key" "una-clave-larga-de-al-menos-32-caracteres"
dotnet user-secrets set "AdminSeed:Password" "Admin12345"

# 2) Revisa la cadena de conexión en appsettings.json (Server=localhost o localhost\SQLEXPRESS)

# 3) Base de datos
dotnet ef database update

# 4) Ejecutar
dotnet run --launch-profile ReportesApi
```

También se puede abrir `ReportesApi.slnx` en Visual Studio y presionar ▶ ReportesApi.

- Swagger: https://localhost:7000/swagger (documentación de cada endpoint; botón **Authorize** para el JWT).
- Desde el emulador de Android: `http://10.0.2.2:5000/api`. Desde un celular: `http://<IP-de-la-PC>:5000/api`.
- Al iniciar por primera vez se crea el administrador `admin@reportes.local`.

## Estructura

```
ReportesApi/
├── Controllers/    AuthController, CategoriasController, ReportesController, AdminController
├── Services/       AuthService, TokenService, CategoriaService, ReporteService, AdminService, ImageService, ReporteMapper
├── Repositories/   UsuarioRepository, CategoriaRepository, ReporteRepository (+ Interfaces/)
├── Models/         Rol, Usuario, Categoria, Estado, Reporte, HistorialEstado
├── DTOs/           Entrada y salida de cada endpoint
├── Validators/     Reglas de FluentValidation que complementan las Data Annotations
├── Data/           AppDbContext, DbSeeder
├── Migrations/     Migración InitialCreate
├── Middleware/     ExceptionHandlingMiddleware (formato de error estándar)
└── wwwroot/uploads Fotos de los reportes (no se suben a Git)
```

## Endpoints

| # | Método | Ruta | Rol |
|---|---|---|---|
| 1 | POST | /api/auth/register | público |
| 2 | POST | /api/auth/login | público |
| 3 | GET | /api/auth/me | con sesión |
| 4 | GET | /api/categorias | con sesión |
| 5 | POST | /api/categorias | Administrador |
| 6 | PUT | /api/categorias/{id} | Administrador (`"activa": false` la desactiva) |
| 7 | GET | /api/reportes/mios?categoriaId=&estadoId= | Ciudadano |
| 8 | GET | /api/reportes/mapa | con sesión |
| 9 | GET | /api/reportes/{id} | dueño o Administrador |
| 10 | POST | /api/reportes (multipart con foto) | Ciudadano |
| 11 | PUT | /api/reportes/{id} (multipart, foto opcional) | dueño, solo Pendiente |
| 12 | DELETE | /api/reportes/{id} | dueño, solo Pendiente |
| 13 | GET | /api/admin/reportes?pagina=&tamanoPagina= | Administrador |
| 14 | PATCH | /api/admin/reportes/{id}/estado | Administrador |
| 15 | GET | /api/reportes/{id}/historial | dueño o Administrador |
| 16 | GET | /api/admin/estadisticas | Administrador |

Todos los errores responden con el mismo formato:

```json
{ "success": false, "message": "Descripción del error", "errors": [] }
```

## Seguridad
- Contraseñas con hash **BCrypt**; JWT HMAC-SHA256 de 2 horas con los claims `sub`, `email` y `role`.
- Autorización por rol y por dueño del recurso.
- Validación con **Data Annotations + FluentValidation**.
- Fotos: solo JPG o PNG (se revisa el tipo real del archivo), máximo 5 MB, nombre GUID.

## Pruebas
- `ReportesApi.postman_collection.json`: ejemplos de cada endpoint (incluye crear reporte con foto).
- `ReportesApi.pruebas.postman_collection.json`: **pruebas automatizadas**. En Postman: importar → clic derecho en la colección → **Run collection**. Los tokens se guardan solos al hacer login.
- `ReportesApi.http`: pruebas rápidas desde Visual Studio.