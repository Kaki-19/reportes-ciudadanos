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

    public async Task<(List<Reporte> Items, int Total)> GetPaginaAsync(int? categoriaId, int? estadoId, int pagina, int tamanoPagina)
    {
        var query = _db.Reportes.AsNoTracking().AsQueryable();
        if (categoriaId.HasValue) query = query.Where(r => r.CategoriaId == categoriaId.Value);
        if (estadoId.HasValue) query = query.Where(r => r.EstadoId == estadoId.Value);

        var total = await query.CountAsync();
        var items = await query
            .Include(r => r.Categoria)
            .Include(r => r.Estado)
            .Include(r => r.Usuario)
            .OrderByDescending(r => r.FechaCreacion)
            .Skip((pagina - 1) * tamanoPagina)
            .Take(tamanoPagina)
            .ToListAsync();
        return (items, total);
    }

    public Task<List<Reporte>> GetParaMapaAsync(int? categoriaId, int? estadoId)
    {
        var query = _db.Reportes
            .AsNoTracking()
            .Include(r => r.Categoria)
            .Include(r => r.Estado)
            .AsQueryable();
        if (categoriaId.HasValue) query = query.Where(r => r.CategoriaId == categoriaId.Value);
        if (estadoId.HasValue) query = query.Where(r => r.EstadoId == estadoId.Value);
        return query.OrderByDescending(r => r.FechaCreacion).ToListAsync();
    }

    public Task<Estado?> GetEstadoAsync(int estadoId) =>
        _db.Estados.FirstOrDefaultAsync(e => e.Id == estadoId);

    public Task<List<Estado>> GetEstadosAsync() =>
        _db.Estados.AsNoTracking().OrderBy(e => e.Id).ToListAsync();

    public async Task<Dictionary<int, int>> ContarPorEstadoAsync()
    {
        var filas = await _db.Reportes
            .GroupBy(r => r.EstadoId)
            .Select(g => new { Id = g.Key, Cantidad = g.Count() })
            .ToListAsync();
        return filas.ToDictionary(f => f.Id, f => f.Cantidad);
    }

    public async Task<Dictionary<int, int>> ContarPorCategoriaAsync()
    {
        var filas = await _db.Reportes
            .GroupBy(r => r.CategoriaId)
            .Select(g => new { Id = g.Key, Cantidad = g.Count() })
            .ToListAsync();
        return filas.ToDictionary(f => f.Id, f => f.Cantidad);
    }

    public async Task AddAsync(Reporte reporte) => await _db.Reportes.AddAsync(reporte);

    public void Remove(Reporte reporte) => _db.Reportes.Remove(reporte);

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}