using System.ComponentModel.DataAnnotations;

namespace ReportesApi.DTOs;

/// <summary>Datos del formulario para crear un reporte (multipart/form-data con la foto).</summary>
public class ReporteCreateDto
{
    [Required(ErrorMessage = "El título es obligatorio")]
    [StringLength(120, MinimumLength = 5, ErrorMessage = "El título debe tener entre 5 y 120 caracteres")]
    public string Titulo { get; set; } = string.Empty;

    [Required(ErrorMessage = "La descripción es obligatoria")]
    [StringLength(1000, MinimumLength = 10, ErrorMessage = "La descripción debe tener entre 10 y 1000 caracteres")]
    public string Descripcion { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Selecciona una categoría")]
    public int CategoriaId { get; set; }

    [Range(-90, 90, ErrorMessage = "La latitud no es válida")]
    public decimal Latitud { get; set; }

    [Range(-180, 180, ErrorMessage = "La longitud no es válida")]
    public decimal Longitud { get; set; }

    [StringLength(250, ErrorMessage = "La dirección admite máximo 250 caracteres")]
    public string? Direccion { get; set; }

    [Required(ErrorMessage = "La foto es obligatoria")]
    public IFormFile? Foto { get; set; }
}

/// <summary>Datos para editar un reporte. La foto es opcional: si no se manda, se conserva la actual.</summary>
public class ReporteUpdateDto
{
    [Required(ErrorMessage = "El título es obligatorio")]
    [StringLength(120, MinimumLength = 5, ErrorMessage = "El título debe tener entre 5 y 120 caracteres")]
    public string Titulo { get; set; } = string.Empty;

    [Required(ErrorMessage = "La descripción es obligatoria")]
    [StringLength(1000, MinimumLength = 10, ErrorMessage = "La descripción debe tener entre 10 y 1000 caracteres")]
    public string Descripcion { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "Selecciona una categoría")]
    public int CategoriaId { get; set; }

    [Range(-90, 90, ErrorMessage = "La latitud no es válida")]
    public decimal Latitud { get; set; }

    [Range(-180, 180, ErrorMessage = "La longitud no es válida")]
    public decimal Longitud { get; set; }

    [StringLength(250, ErrorMessage = "La dirección admite máximo 250 caracteres")]
    public string? Direccion { get; set; }

    public IFormFile? Foto { get; set; }
}

public class CatalogoDto
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
}

public class EstadoDto
{
    public int Id { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
}

/// <summary>Reporte tal como lo recibe la app (listado y detalle).</summary>
public class ReporteResponseDto
{
    public int Id { get; set; }
    public string Folio { get; set; } = string.Empty;
    public string Titulo { get; set; } = string.Empty;
    public string Descripcion { get; set; } = string.Empty;
    public CatalogoDto Categoria { get; set; } = new();
    public EstadoDto Estado { get; set; } = new();
    public decimal Latitud { get; set; }
    public decimal Longitud { get; set; }
    public string? Direccion { get; set; }
    /// <summary>Ruta relativa de la imagen, por ejemplo /uploads/3f2a....jpg</summary>
    public string FotoUrl { get; set; } = string.Empty;
    public string UsuarioNombre { get; set; } = string.Empty;
    public DateTime FechaCreacion { get; set; }
    public DateTime? FechaActualizacion { get; set; }
    /// <summary>true si el reporte sigue Pendiente (se puede editar o eliminar)</summary>
    public bool Editable { get; set; }
}

public class HistorialEstadoDto
{
    public int Id { get; set; }
    public EstadoDto? EstadoAnterior { get; set; }
    public EstadoDto EstadoNuevo { get; set; } = new();
    public string UsuarioNombre { get; set; } = string.Empty;
    public string? Comentario { get; set; }
    public DateTime Fecha { get; set; }
}

/// <summary>Detalle del reporte con su historial de estados.</summary>
public class ReporteDetalleDto : ReporteResponseDto
{
    public List<HistorialEstadoDto> Historial { get; set; } = new();
}