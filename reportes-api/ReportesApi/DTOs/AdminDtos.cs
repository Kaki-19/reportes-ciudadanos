using System.ComponentModel.DataAnnotations;

namespace ReportesApi.DTOs;

/// <summary>Cambio de estado que hace el administrador (RF-10).</summary>
public class CambiarEstadoDto
{
    [Range(1, 5, ErrorMessage = "El estado no es válido")]
    public int EstadoId { get; set; }

    [Required(ErrorMessage = "El comentario es obligatorio")]
    [StringLength(500, MinimumLength = 5, ErrorMessage = "El comentario debe tener entre 5 y 500 caracteres")]
    public string Comentario { get; set; } = string.Empty;
}

/// <summary>Resultado paginado (endpoint 13).</summary>
public class PaginaDto<T>
{
    public List<T> Items { get; set; } = new();
    public int Total { get; set; }
    public int Pagina { get; set; }
    public int TamanoPagina { get; set; }
    public int TotalPaginas { get; set; }
}

public class ConteoDto
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Color { get; set; }
    public int Cantidad { get; set; }
}

/// <summary>Estadísticas básicas para el administrador (endpoint 16).</summary>
public class EstadisticasDto
{
    public int Total { get; set; }
    public List<ConteoDto> PorEstado { get; set; } = new();
    public List<ConteoDto> PorCategoria { get; set; } = new();
}

/// <summary>Datos mínimos de un reporte para dibujarlo como pin en el mapa (endpoint 8).</summary>
public class MapaReporteDto
{
    public int Id { get; set; }
    public string Folio { get; set; } = string.Empty;
    public string Titulo { get; set; } = string.Empty;
    public decimal Latitud { get; set; }
    public decimal Longitud { get; set; }
    public CatalogoDto Categoria { get; set; } = new();
    public EstadoDto Estado { get; set; } = new();
    /// <summary>true si el reporte es del usuario que consulta (solo esos abren el detalle)</summary>
    public bool EsPropio { get; set; }
}