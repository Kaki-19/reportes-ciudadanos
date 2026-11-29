using ReportesApi.Models;

namespace ReportesApi.Repositories.Interfaces;

public interface IReporteRepository
{
    Task<List<Reporte>> GetByUsuarioAsync(int usuarioId, int? categoriaId, int? estadoId);
    /// <summary>Reporte con categoría, estado y usuario (con seguimiento para poder modificarlo).</summary>
    Task<Reporte?> GetByIdAsync(int id);
    /// <summary>Reporte con todo su historial, solo lectura.</summary>
    Task<Reporte?> GetDetalleAsync(int id);
    Task<List<HistorialEstado>> GetHistorialAsync(int reporteId);
    Task<bool> ExistsFolioAsync(string folio);
    Task AddAsync(Reporte reporte);
    void Remove(Reporte reporte);
    Task SaveChangesAsync();
}