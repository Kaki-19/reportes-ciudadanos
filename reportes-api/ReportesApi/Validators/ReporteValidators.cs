using FluentValidation;
using ReportesApi.DTOs;
using ReportesApi.Services;

namespace ReportesApi.Validators;

/// <summary>Reglas compartidas para la foto de un reporte (la firma real del archivo se revisa además en ImageService).</summary>
internal static class FotoReglas
{
    private static readonly string[] TiposPermitidos = { "image/jpeg", "image/jpg", "image/png" };

    public static bool TipoValido(IFormFile? foto) =>
        foto is null || TiposPermitidos.Contains((foto.ContentType ?? string.Empty).ToLowerInvariant());

    public static bool TamanoValido(IFormFile? foto) =>
        foto is null || foto.Length <= ImageService.TamanoMaximo;
}

/// <summary>Validación del formulario para crear un reporte.</summary>
public class ReporteCreateDtoValidator : AbstractValidator<ReporteCreateDto>
{
    public ReporteCreateDtoValidator()
    {
        RuleFor(x => x.Titulo).Must(t => !string.IsNullOrWhiteSpace(t)).WithMessage("El título no puede estar vacío");
        RuleFor(x => x.Descripcion).Must(d => !string.IsNullOrWhiteSpace(d)).WithMessage("La descripción no puede estar vacía");
        RuleFor(x => x.Foto).Must(FotoReglas.TipoValido).WithMessage("Solo se aceptan imágenes JPG o PNG");
        RuleFor(x => x.Foto).Must(FotoReglas.TamanoValido).WithMessage("La foto no puede pesar más de 5 MB");
    }
}

/// <summary>Validación del formulario para editar un reporte (la foto es opcional).</summary>
public class ReporteUpdateDtoValidator : AbstractValidator<ReporteUpdateDto>
{
    public ReporteUpdateDtoValidator()
    {
        RuleFor(x => x.Titulo).Must(t => !string.IsNullOrWhiteSpace(t)).WithMessage("El título no puede estar vacío");
        RuleFor(x => x.Descripcion).Must(d => !string.IsNullOrWhiteSpace(d)).WithMessage("La descripción no puede estar vacía");
        RuleFor(x => x.Foto).Must(FotoReglas.TipoValido).WithMessage("Solo se aceptan imágenes JPG o PNG");
        RuleFor(x => x.Foto).Must(FotoReglas.TamanoValido).WithMessage("La foto no puede pesar más de 5 MB");
    }
}