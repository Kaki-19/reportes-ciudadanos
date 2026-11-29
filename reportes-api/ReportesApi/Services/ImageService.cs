using ReportesApi.Exceptions;
using ReportesApi.Services.Interfaces;

namespace ReportesApi.Services;

/// <summary>
/// Guarda las fotos de los reportes (sección 2.6 de seguridad):
/// solo JPG y PNG, máximo 5 MB, se valida el tipo REAL del archivo leyendo sus primeros bytes
/// y el nombre se genera con un GUID para que nadie pueda sobrescribir otra imagen.
/// </summary>
public class ImageService : IImageService
{
    public const long TamanoMaximo = 5 * 1024 * 1024; // 5 MB
    private const string Carpeta = "uploads";

    private static readonly byte[] FirmaJpg = { 0xFF, 0xD8, 0xFF };
    private static readonly byte[] FirmaPng = { 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A };

    private readonly IWebHostEnvironment _env;

    public ImageService(IWebHostEnvironment env) => _env = env;

    public async Task<string> GuardarAsync(IFormFile archivo)
    {
        if (archivo is null || archivo.Length == 0)
            throw AppException.BadRequest("La foto es obligatoria");

        if (archivo.Length > TamanoMaximo)
            throw AppException.BadRequest("La foto no puede pesar más de 5 MB",
                $"Tamaño recibido: {archivo.Length / 1024 / 1024.0:F1} MB");

        // Leemos los primeros bytes para saber el tipo real (no confiamos en la extensión)
        var cabecera = new byte[8];
        await using (var lectura = archivo.OpenReadStream())
        {
            var leidos = await lectura.ReadAsync(cabecera.AsMemory(0, cabecera.Length));
            if (leidos < 3) throw AppException.BadRequest("El archivo no es una imagen válida");
        }

        string extension;
        if (cabecera.Take(FirmaJpg.Length).SequenceEqual(FirmaJpg)) extension = ".jpg";
        else if (cabecera.SequenceEqual(FirmaPng)) extension = ".png";
        else throw AppException.BadRequest("Formato no permitido", "Solo se aceptan imágenes JPG o PNG");

        var carpetaFisica = Path.Combine(RutaWebRoot(), Carpeta);
        Directory.CreateDirectory(carpetaFisica);

        var nombre = $"{Guid.NewGuid():N}{extension}";
        var rutaFisica = Path.Combine(carpetaFisica, nombre);

        await using (var destino = new FileStream(rutaFisica, FileMode.CreateNew))
        {
            await archivo.CopyToAsync(destino);
        }

        return $"/{Carpeta}/{nombre}";
    }

    public void Eliminar(string? rutaRelativa)
    {
        if (string.IsNullOrWhiteSpace(rutaRelativa)) return;

        // Solo borramos archivos dentro de wwwroot/uploads (evita rutas maliciosas)
        var nombre = Path.GetFileName(rutaRelativa);
        var rutaFisica = Path.Combine(RutaWebRoot(), Carpeta, nombre);
        if (File.Exists(rutaFisica)) File.Delete(rutaFisica);
    }

    private string RutaWebRoot() =>
        _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
}