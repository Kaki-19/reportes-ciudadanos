using ReportesApi.DTOs;
using ReportesApi.Exceptions;
using ReportesApi.Models;
using ReportesApi.Repositories.Interfaces;
using ReportesApi.Services.Interfaces;

namespace ReportesApi.Services;

/// <summary>
/// Reglas de negocio de los reportes:
/// - la categoría debe existir y estar activa,
/// - solo el dueño edita o elimina, y solo mientras el reporte está Pendiente,
/// - al crear se registra el primer movimiento del historial,
/// - el detalle lo ve el dueño o un administrador.
/// </summary>
public class ReporteService : IReporteService
{
    private readonly IReporteRepository _reportes;
    private readonly ICategoriaRepository _categorias;
    private readonly IImageService _imagenes;

    public ReporteService(IReporteRepository reportes, ICategoriaRepository categorias, IImageService imagenes)
    {
        _reportes = reportes;
        _categorias = categorias;
        _imagenes = imagenes;
    }

    public async Task<List<ReporteResponseDto>> GetMisReportesAsync(int usuarioId, int? categoriaId, int? estadoId)
    {
        var lista = await _reportes.GetByUsuarioAsync(usuarioId, categoriaId, estadoId);
        return lista.Select(r => Llenar(new ReporteResponseDto(), r)).ToList();
    }

    public async Task<ReporteDetalleDto> GetDetalleAsync(int id, int usuarioId, bool esAdmin)
    {
        var reporte = await _reportes.GetDetalleAsync(id)
                      ?? throw AppException.NotFound($"No existe el reporte {id}");
        VerificarAcceso(reporte, usuarioId, esAdmin);
        return MapDetalle(reporte);
    }

    public async Task<List<HistorialEstadoDto>> GetHistorialAsync(int id, int usuarioId, bool esAdmin)
    {
        var reporte = await _reportes.GetByIdAsync(id)
                      ?? throw AppException.NotFound($"No existe el reporte {id}");
        VerificarAcceso(reporte, usuarioId, esAdmin);
        var historial = await _reportes.GetHistorialAsync(id);
        return historial.Select(MapHistorial).ToList();
    }

    public async Task<ReporteDetalleDto> CreateAsync(ReporteCreateDto dto, int usuarioId)
    {
        await ValidarCategoriaAsync(dto.CategoriaId);

        var fotoUrl = await _imagenes.GuardarAsync(dto.Foto!);
        var ahora = DateTime.Now;

        var reporte = new Reporte
        {
            Folio = await GenerarFolioAsync(ahora),
            Titulo = dto.Titulo.Trim(),
            Descripcion = dto.Descripcion.Trim(),
            UsuarioId = usuarioId,
            CategoriaId = dto.CategoriaId,
            EstadoId = Estado.Pendiente,
            Latitud = Math.Round(dto.Latitud, 6),
            Longitud = Math.Round(dto.Longitud, 6),
            Direccion = string.IsNullOrWhiteSpace(dto.Direccion) ? null : dto.Direccion.Trim(),
            FotoUrl = fotoUrl,
            FechaCreacion = ahora
        };

        // Primer movimiento del historial (CU-01): sin estado anterior -> Pendiente.
        // Se guarda en el mismo SaveChanges que el reporte, así que se guardan los dos o ninguno.
        reporte.Historial.Add(new HistorialEstado
        {
            EstadoAnteriorId = null,
            EstadoNuevoId = Estado.Pendiente,
            UsuarioId = usuarioId,
            Comentario = "Reporte creado",
            Fecha = ahora
        });

        try
        {
            await _reportes.AddAsync(reporte);
            await _reportes.SaveChangesAsync();
        }
        catch
        {
            _imagenes.Eliminar(fotoUrl); // si falla la BD no dejamos la imagen huérfana
            throw;
        }

        return await GetDetalleAsync(reporte.Id, usuarioId, esAdmin: false);
    }

    public async Task<ReporteDetalleDto> UpdateAsync(int id, ReporteUpdateDto dto, int usuarioId)
    {
        var reporte = await _reportes.GetByIdAsync(id)
                      ?? throw AppException.NotFound($"No existe el reporte {id}");

        VerificarDuenoYPendiente(reporte, usuarioId, "editar");
        await ValidarCategoriaAsync(dto.CategoriaId);

        string? fotoAnterior = null;
        if (dto.Foto is not null && dto.Foto.Length > 0)
        {
            fotoAnterior = reporte.FotoUrl;
            reporte.FotoUrl = await _imagenes.GuardarAsync(dto.Foto);
        }

        reporte.Titulo = dto.Titulo.Trim();
        reporte.Descripcion = dto.Descripcion.Trim();
        reporte.CategoriaId = dto.CategoriaId;
        reporte.Latitud = Math.Round(dto.Latitud, 6);
        reporte.Longitud = Math.Round(dto.Longitud, 6);
        reporte.Direccion = string.IsNullOrWhiteSpace(dto.Direccion) ? null : dto.Direccion.Trim();
        reporte.FechaActualizacion = DateTime.Now;

        await _reportes.SaveChangesAsync();
        _imagenes.Eliminar(fotoAnterior); // la foto vieja se borra solo cuando el cambio ya se guardó

        return await GetDetalleAsync(id, usuarioId, esAdmin: false);
    }

    public async Task DeleteAsync(int id, int usuarioId)
    {
        var reporte = await _reportes.GetByIdAsync(id)
                      ?? throw AppException.NotFound($"No existe el reporte {id}");

        VerificarDuenoYPendiente(reporte, usuarioId, "eliminar");

        var foto = reporte.FotoUrl;
        _reportes.Remove(reporte); // el historial se borra en cascada (ON DELETE CASCADE)
        await _reportes.SaveChangesAsync();
        _imagenes.Eliminar(foto);
    }

    // ---------------- Reglas ----------------

    private async Task ValidarCategoriaAsync(int categoriaId)
    {
        var categoria = await _categorias.GetByIdAsync(categoriaId);
        if (categoria is null || !categoria.Activa)
            throw AppException.BadRequest("La categoría no existe o está desactivada");
    }

    private static void VerificarAcceso(Reporte reporte, int usuarioId, bool esAdmin)
    {
        if (!esAdmin && reporte.UsuarioId != usuarioId)
            throw AppException.Forbidden("No tienes acceso a este reporte");
    }

    private static void VerificarDuenoYPendiente(Reporte reporte, int usuarioId, string accion)
    {
        if (reporte.UsuarioId != usuarioId)
            throw AppException.Forbidden($"Solo el dueño puede {accion} el reporte");

        if (reporte.EstadoId != Estado.Pendiente)
            throw AppException.Conflict($"El reporte ya no se puede {accion}",
                $"Estado actual: {reporte.Estado?.Nombre}");
    }

    /// <summary>Folio legible, por ejemplo RC-261128-4F7A2C.</summary>
    private async Task<string> GenerarFolioAsync(DateTime fecha)
    {
        string folio;
        do
        {
            folio = $"RC-{fecha:yyMMdd}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";
        } while (await _reportes.ExistsFolioAsync(folio));
        return folio;
    }

    // ---------------- Mapeos ----------------

    private static T Llenar<T>(T dto, Reporte r) where T : ReporteResponseDto
    {
        dto.Id = r.Id;
        dto.Folio = r.Folio;
        dto.Titulo = r.Titulo;
        dto.Descripcion = r.Descripcion;
        dto.Categoria = new CatalogoDto { Id = r.CategoriaId, Nombre = r.Categoria?.Nombre ?? string.Empty };
        dto.Estado = MapEstado(r.Estado) ?? new EstadoDto { Id = r.EstadoId };
        dto.Latitud = r.Latitud;
        dto.Longitud = r.Longitud;
        dto.Direccion = r.Direccion;
        dto.FotoUrl = r.FotoUrl;
        dto.UsuarioNombre = r.Usuario?.Nombre ?? string.Empty;
        dto.FechaCreacion = r.FechaCreacion;
        dto.FechaActualizacion = r.FechaActualizacion;
        dto.Editable = r.EstadoId == Estado.Pendiente;
        return dto;
    }

    private static ReporteDetalleDto MapDetalle(Reporte r)
    {
        var dto = Llenar(new ReporteDetalleDto(), r);
        dto.Historial = r.Historial.OrderBy(h => h.Fecha).Select(MapHistorial).ToList();
        return dto;
    }

    private static HistorialEstadoDto MapHistorial(HistorialEstado h) => new()
    {
        Id = h.Id,
        EstadoAnterior = MapEstado(h.EstadoAnterior),
        EstadoNuevo = MapEstado(h.EstadoNuevo) ?? new EstadoDto { Id = h.EstadoNuevoId },
        UsuarioNombre = h.Usuario?.Nombre ?? string.Empty,
        Comentario = h.Comentario,
        Fecha = h.Fecha
    };

    private static EstadoDto? MapEstado(Estado? e) =>
        e is null ? null : new EstadoDto { Id = e.Id, Nombre = e.Nombre, Color = e.Color };
}