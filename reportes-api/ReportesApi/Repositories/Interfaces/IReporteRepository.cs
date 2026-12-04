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

    // ---- Semana 4: administración, mapa y estadísticas ----
    /// <summary>Todos los reportes con filtros, del más reciente al más antiguo, por páginas.</summary>
    Task<(List<Reporte> Items, int Total)> GetPaginaAsync(int? categoriaId, int? estadoId, int pagina, int tamanoPagina);
    /// <summary>Reportes con coordenadas para el mapa (solo lectura).</summary>
    Task<List<Reporte>> GetParaMapaAsync(int? categoriaId, int? estadoId);
    Task<Estado?> GetEstadoAsync(int estadoId);
    Task<List<Estado>> GetEstadosAsync();
    /// <summary>Cantidad de reportes por EstadoId.</summary>
    Task<Dictionary<int, int>> ContarPorEstadoAsync();
    /// <summary>Cantidad de reportes por CategoriaId.</summary>
    Task<Dictionary<int, int>> ContarPorCategoriaAsync();
    Task AddAsync(Reporte reporte);
    void Remove(Reporte reporte);
    Task SaveChangesAsync();
}