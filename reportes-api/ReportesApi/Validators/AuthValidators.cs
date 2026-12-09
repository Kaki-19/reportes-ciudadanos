using FluentValidation;
using ReportesApi.DTOs;

namespace ReportesApi.Validators;

/// <summary>
/// Reglas extra del registro que no cubren las Data Annotations:
/// el nombre no puede ser solo espacios y la contraseña debe tener letras y números.
/// </summary>
public class RegisterDtoValidator : AbstractValidator<RegisterDto>
{
    public RegisterDtoValidator()
    {
        RuleFor(x => x.Nombre)
            .Must(n => !string.IsNullOrWhiteSpace(n))
            .WithMessage("El nombre no puede estar vacío");

        RuleFor(x => x.Password)
            .Matches("[A-Za-z]").WithMessage("La contraseña debe incluir al menos una letra")
            .Matches("[0-9]").WithMessage("La contraseña debe incluir al menos un número")
            .When(x => !string.IsNullOrEmpty(x.Password));
    }
}