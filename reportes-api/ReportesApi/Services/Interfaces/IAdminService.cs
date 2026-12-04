using ReportesApi.DTOs;

namespace ReportesApi.Services.Interfaces;

public interface IAdminService
{
    Task<PaginaDto<ReporteResponseDto>> GetReportesAsync(int? categoriaId, int? estadoId, int pagina, int tamanoPagina);
    Task<ReporteDetalleDto> CambiarEstadoAsync(int reporteId, CambiarEstadoDto dto, int adminId);
    Task<EstadisticasDto> GetEstadisticasAsync();
}