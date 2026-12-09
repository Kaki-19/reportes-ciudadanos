using FluentValidation;
using ReportesApi.DTOs;

namespace ReportesApi.Validators;

/// <summary>El comentario del cambio de estado no puede ser solo espacios.</summary>
public class CambiarEstadoDtoValidator : AbstractValidator<CambiarEstadoDto>
{
    public CambiarEstadoDtoValidator()
    {
        RuleFor(x => x.Comentario)
            .Must(c => !string.IsNullOrWhiteSpace(c))
            .WithMessage("El comentario no puede estar vacío");
    }
}

/// <summary>El nombre de una categoría nueva no puede ser solo espacios.</summary>
public class CategoriaCreateDtoValidator : AbstractValidator<CategoriaCreateDto>
{
    public CategoriaCreateDtoValidator()
    {
        RuleFor(x => x.Nombre)
            .Must(n => !string.IsNullOrWhiteSpace(n))
            .WithMessage("El nombre no puede estar vacío");
    }
}

/// <summary>El nombre de una categoría editada no puede ser solo espacios.</summary>
public class CategoriaUpdateDtoValidator : AbstractValidator<CategoriaUpdateDto>
{
    public CategoriaUpdateDtoValidator()
    {
        RuleFor(x => x.Nombre)
            .Must(n => !string.IsNullOrWhiteSpace(n))
            .WithMessage("El nombre no puede estar vacío");
    }
}