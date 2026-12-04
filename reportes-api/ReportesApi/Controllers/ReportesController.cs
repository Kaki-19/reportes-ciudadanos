using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ReportesApi.DTOs;
using ReportesApi.Extensions;
using ReportesApi.Models;
using ReportesApi.Services.Interfaces;

namespace ReportesApi.Controllers;

[ApiController]
[Route("api/reportes")]
[Authorize]
[Produces("application/json")]
public class ReportesController : ControllerBase
{
    private readonly IReporteService _service;

    public ReportesController(IReporteService service) => _service = service;

    /// <summary>Lista los reportes del ciudadano autenticado. Filtros opcionales por categoría y estado.</summary>
    [HttpGet("mios")]
    [Authorize(Roles = Rol.Ciudadano)]
    [ProducesResponseType(typeof(List<ReporteResponseDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<ReporteResponseDto>>> GetMios([FromQuery] int? categoriaId, [FromQuery] int? estadoId) =>
        Ok(await _service.GetMisReportesAsync(User.GetUsuarioId(), categoriaId, estadoId));

    /// <summary>Reportes con coordenadas para el mapa (todos los usuarios). EsPropio marca los del usuario.</summary>
    [HttpGet("mapa")]
    [ProducesResponseType(typeof(List<MapaReporteDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<List<MapaReporteDto>>> GetMapa([FromQuery] int? categoriaId, [FromQuery] int? estadoId) =>
        Ok(await _service.GetMapaAsync(User.GetUsuarioId(), categoriaId, estadoId));

    /// <summary>Detalle de un reporte con su historial (dueño o administrador).</summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ReporteDetalleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ReporteDetalleDto>> GetById(int id) =>
        Ok(await _service.GetDetalleAsync(id, User.GetUsuarioId(), User.EsAdministrador()));

    /// <summary>Historial de cambios de estado de un reporte (dueño o administrador).</summary>
    [HttpGet("{id:int}/historial")]
    [ProducesResponseType(typeof(List<HistorialEstadoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<HistorialEstadoDto>>> GetHistorial(int id) =>
        Ok(await _service.GetHistorialAsync(id, User.GetUsuarioId(), User.EsAdministrador()));

    /// <summary>Crea un reporte con foto (multipart/form-data). Queda en estado Pendiente.</summary>
    [HttpPost]
    [Authorize(Roles = Rol.Ciudadano)]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    [ProducesResponseType(typeof(ReporteDetalleDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<ReporteDetalleDto>> Create([FromForm] ReporteCreateDto dto)
    {
        var creado = await _service.CreateAsync(dto, User.GetUsuarioId());
        return CreatedAtAction(nameof(GetById), new { id = creado.Id }, creado);
    }

    /// <summary>Edita un reporte propio que siga Pendiente. La foto es opcional.</summary>
    [HttpPut("{id:int}")]
    [Consumes("multipart/form-data")]
    [RequestSizeLimit(6 * 1024 * 1024)]
    [ProducesResponseType(typeof(ReporteDetalleDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ReporteDetalleDto>> Update(int id, [FromForm] ReporteUpdateDto dto) =>
        Ok(await _service.UpdateAsync(id, dto, User.GetUsuarioId()));

    /// <summary>Elimina un reporte propio que siga Pendiente.</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ErrorResponseDto), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id, User.GetUsuarioId());
        return NoContent();
    }
}