using ReportesApi.DTOs;
using ReportesApi.Models;

namespace ReportesApi.Services;

/// <summary>Convierte las entidades de reportes en los DTOs que recibe la app (lo usan ReporteService y AdminService).</summary>
public static class ReporteMapper
{
    public static ReporteResponseDto ToResponse(Reporte r) => Llenar(new ReporteResponseDto(), r);

    public static ReporteDetalleDto ToDetalle(Reporte r)
    {
        var dto = Llenar(new ReporteDetalleDto(), r);
        dto.Historial = r.Historial.OrderBy(h => h.Fecha).Select(ToHistorial).ToList();
        return dto;
    }

    public static HistorialEstadoDto ToHistorial(HistorialEstado h) => new()
    {
        Id = h.Id,
        EstadoAnterior = ToEstado(h.EstadoAnterior),
        EstadoNuevo = ToEstado(h.EstadoNuevo) ?? new EstadoDto { Id = h.EstadoNuevoId },
        UsuarioNombre = h.Usuario?.Nombre ?? string.Empty,
        Comentario = h.Comentario,
        Fecha = h.Fecha
    };

    public static MapaReporteDto ToMapa(Reporte r, int usuarioId) => new()
    {
        Id = r.Id,
        Folio = r.Folio,
        Titulo = r.Titulo,
        Latitud = r.Latitud,
        Longitud = r.Longitud,
        Categoria = new CatalogoDto { Id = r.CategoriaId, Nombre = r.Categoria?.Nombre ?? string.Empty },
        Estado = ToEstado(r.Estado) ?? new EstadoDto { Id = r.EstadoId },
        EsPropio = r.UsuarioId == usuarioId
    };

    public static EstadoDto? ToEstado(Estado? e) =>
        e is null ? null : new EstadoDto { Id = e.Id, Nombre = e.Nombre, Color = e.Color };

    private static T Llenar<T>(T dto, Reporte r) where T : ReporteResponseDto
    {
        dto.Id = r.Id;
        dto.Folio = r.Folio;
        dto.Titulo = r.Titulo;
        dto.Descripcion = r.Descripcion;
        dto.Categoria = new CatalogoDto { Id = r.CategoriaId, Nombre = r.Categoria?.Nombre ?? string.Empty };
        dto.Estado = ToEstado(r.Estado) ?? new EstadoDto { Id = r.EstadoId };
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
}