using ReportesApi.DTOs;
using ReportesApi.Exceptions;
using ReportesApi.Models;
using ReportesApi.Repositories.Interfaces;
using ReportesApi.Services.Interfaces;

namespace ReportesApi.Services;

/// <summary>
/// Operaciones del administrador (CU-03):
/// ver todos los reportes, cambiar su estado con un comentario y consultar estadísticas.
/// Reglas del cambio de estado:
/// - no se puede regresar a Pendiente,
/// - el nuevo estado debe ser distinto al actual,
/// - un reporte Resuelto o Rechazado ya está cerrado y no cambia,
/// - cada cambio queda en el historial con quién, cuándo, de qué a qué estado y el comentario (RF-11).
/// </summary>
public class AdminService : IAdminService
{
    public const int TamanoPaginaMaximo = 50;

    private readonly IReporteRepository _reportes;
    private readonly ICategoriaRepository _categorias;
    private readonly IReporteService _reporteService;

    public AdminService(IReporteRepository reportes, ICategoriaRepository categorias, IReporteService reporteService)
    {
        _reportes = reportes;
        _categorias = categorias;
        _reporteService = reporteService;
    }

    public async Task<PaginaDto<ReporteResponseDto>> GetReportesAsync(int? categoriaId, int? estadoId, int pagina, int tamanoPagina)
    {
        pagina = Math.Max(1, pagina);
        tamanoPagina = Math.Clamp(tamanoPagina, 1, TamanoPaginaMaximo);

        var (items, total) = await _reportes.GetPaginaAsync(categoriaId, estadoId, pagina, tamanoPagina);
        return new PaginaDto<ReporteResponseDto>
        {
            Items = items.Select(ReporteMapper.ToResponse).ToList(),
            Total = total,
            Pagina = pagina,
            TamanoPagina = tamanoPagina,
            TotalPaginas = (int)Math.Ceiling(total / (double)tamanoPagina)
        };
    }

    public async Task<ReporteDetalleDto> CambiarEstadoAsync(int reporteId, CambiarEstadoDto dto, int adminId)
    {
        var reporte = await _reportes.GetByIdAsync(reporteId)
                      ?? throw AppException.NotFound($"No existe el reporte {reporteId}");

        var nuevo = await _reportes.GetEstadoAsync(dto.EstadoId)
                    ?? throw AppException.BadRequest("El estado no es válido");

        if (nuevo.Id == Estado.Pendiente)
            throw AppException.BadRequest("Un reporte no puede regresar a Pendiente");

        if (reporte.EstadoId is Estado.Resuelto or Estado.Rechazado)
            throw AppException.Conflict("El reporte ya fue cerrado y no puede cambiar de estado",
                $"Estado actual: {reporte.Estado?.Nombre}");

        if (reporte.EstadoId == nuevo.Id)
            throw AppException.Conflict($"El reporte ya está en estado {nuevo.Nombre}");

        var ahora = DateTime.Now;
        reporte.Historial.Add(new HistorialEstado
        {
            EstadoAnteriorId = reporte.EstadoId,
            EstadoNuevoId = nuevo.Id,
            UsuarioId = adminId,
            Comentario = dto.Comentario.Trim(),
            Fecha = ahora
        });
        reporte.EstadoId = nuevo.Id;
        reporte.FechaActualizacion = ahora;

        // El cambio de estado y su registro en el historial se guardan juntos
        await _reportes.SaveChangesAsync();

        return await _reporteService.GetDetalleAsync(reporteId, adminId, esAdmin: true);
    }

    public async Task<EstadisticasDto> GetEstadisticasAsync()
    {
        var porEstado = await _reportes.ContarPorEstadoAsync();
        var porCategoria = await _reportes.ContarPorCategoriaAsync();
        var estados = await _reportes.GetEstadosAsync();
        var categorias = await _categorias.GetAllAsync(incluirInactivas: true);

        return new EstadisticasDto
        {
            Total = porEstado.Values.Sum(),
            PorEstado = estados.Select(e => new ConteoDto
            {
                Id = e.Id,
                Nombre = e.Nombre,
                Color = e.Color,
                Cantidad = porEstado.GetValueOrDefault(e.Id)
            }).ToList(),
            PorCategoria = categorias.Select(c => new ConteoDto
            {
                Id = c.Id,
                Nombre = c.Nombre,
                Cantidad = porCategoria.GetValueOrDefault(c.Id)
            }).OrderByDescending(c => c.Cantidad).ThenBy(c => c.Nombre).ToList()
        };
    }
}