using Microsoft.EntityFrameworkCore;
using ReportesApi.Data;
using ReportesApi.Models;
using ReportesApi.Repositories.Interfaces;

namespace ReportesApi.Repositories;

public class ReporteRepository : IReporteRepository
{
    private readonly AppDbContext _db;

    public ReporteRepository(AppDbContext db) => _db = db;

    public Task<List<Reporte>> GetByUsuarioAsync(int usuarioId, int? categoriaId, int? estadoId)
    {
        var query = _db.Reportes
            .AsNoTracking()
            .Include(r => r.Categoria)
            .Include(r => r.Estado)
            .Include(r => r.Usuario)
            .Where(r => r.UsuarioId == usuarioId);

        if (categoriaId.HasValue) query = query.Where(r => r.CategoriaId == categoriaId.Value);
        if (estadoId.HasValue) query = query.Where(r => r.EstadoId == estadoId.Value);

        return query.OrderByDescending(r => r.FechaCreacion).ToListAsync();
    }

    public Task<Reporte?> GetByIdAsync(int id) =>
        _db.Reportes
            .Include(r => r.Categoria)
            .Include(r => r.Estado)
            .Include(r => r.Usuario)
            .FirstOrDefaultAsync(r => r.Id == id);

    public Task<Reporte?> GetDetalleAsync(int id) =>
        _db.Reportes
            .AsNoTracking()
            .Include(r => r.Categoria)
            .Include(r => r.Estado)
            .Include(r => r.Usuario)
            .Include(r => r.Historial).ThenInclude(h => h.EstadoAnterior)
            .Include(r => r.Historial).ThenInclude(h => h.EstadoNuevo)
            .Include(r => r.Historial).ThenInclude(h => h.Usuario)
            .FirstOrDefaultAsync(r => r.Id == id);

    public Task<List<HistorialEstado>> GetHistorialAsync(int reporteId) =>
        _db.HistorialEstados
            .AsNoTracking()
            .Include(h => h.EstadoAnterior)
            .Include(h => h.EstadoNuevo)
            .Include(h => h.Usuario)
            .Where(h => h.ReporteId == reporteId)
            .OrderBy(h => h.Fecha)
            .ToListAsync();

    public Task<bool> ExistsFolioAsync(string folio) =>
        _db.Reportes.AnyAsync(r => r.Folio == folio);

    public async Task AddAsync(Reporte reporte) => await _db.Reportes.AddAsync(reporte);

    public void Remove(Reporte reporte) => _db.Reportes.Remove(reporte);

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}