namespace ReportesApi.Services.Interfaces;

public interface IImageService
{
    /// <summary>Valida y guarda la imagen en wwwroot/uploads. Devuelve la ruta relativa (/uploads/archivo.jpg).</summary>
    Task<string> GuardarAsync(IFormFile archivo);
    /// <summary>Borra del disco una imagen guardada antes (no falla si ya no existe).</summary>
    void Eliminar(string? rutaRelativa);
}