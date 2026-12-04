using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReportesApi.DTOs;
using ReportesApi.Extensions;
using ReportesApi.Models;
using ReportesApi.Services.Interfaces;

namespace ReportesApi.Controllers;

/// <summary>Endpoints exclusivos del administrador (13, 14 y 16 del diseño de la API).</summary>
[ApiController]
[Route("api/admin")]
[Authorize(Roles = Rol.Administrador)]
[Produces("application/json")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _service;

    public AdminController(IAdminService service) => _service = service;

    /// <summary>Todos los reportes con filtros por categoría y estado, paginados.</summary>
    [HttpGet("reportes")]
    [ProducesResponseType(typeof(PaginaDto<ReporteResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<PaginaDto<ReporteResponseDto>>> GetReportes(
        [FromQuery] int? categoriaId, [FromQuery] int? estadoId,
        [FromQuery] int pagina = 1, [FromQuery] int tamanoPagina = 20) =>
        Ok(await _service.GetReportesAsync(categoriaId, estadoId, pagina, tamanoPagina));

    /// <summary>Cambia el estado de un reporte con un comentario y lo registra en el historial.</summary>
    [HttpPatch("reportes/{id:int}/estado")]
    [ProducesResponseType(typeof(ReporteDetalleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ReporteDetalleDto>> CambiarEstado(int id, [FromBody] CambiarEstadoDto dto) =>
        Ok(await _service.CambiarEstadoAsync(id, dto, User.GetUsuarioId()));

    /// <summary>Conteo de reportes por estado y por categoría.</summary>
    [HttpGet("estadisticas")]
    [ProducesResponseType(typeof(EstadisticasDto), StatusCodes.Status200OK)]
    public async Task<ActionResult<EstadisticasDto>> GetEstadisticas() =>
        Ok(await _service.GetEstadisticasAsync());
}