using ReportesApi.DTOs;

namespace ReportesApi.Services.Interfaces;

public interface IReporteService
{
    Task<List<ReporteResponseDto>> GetMisReportesAsync(int usuarioId, int? categoriaId, int? estadoId);
    Task<ReporteDetalleDto> GetDetalleAsync(int id, int usuarioId, bool esAdmin);
    Task<List<HistorialEstadoDto>> GetHistorialAsync(int id, int usuarioId, bool esAdmin);
    Task<ReporteDetalleDto> CreateAsync(ReporteCreateDto dto, int usuarioId);
    Task<ReporteDetalleDto> UpdateAsync(int id, ReporteUpdateDto dto, int usuarioId);
    Task DeleteAsync(int id, int usuarioId);
    /// <summary>Pines del mapa (endpoint 8). EsPropio indica cuáles son del usuario.</summary>
    Task<List<MapaReporteDto>> GetMapaAsync(int usuarioId, int? categoriaId, int? estadoId);
}