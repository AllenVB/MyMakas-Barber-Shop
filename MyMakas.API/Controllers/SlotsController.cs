using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyMakas.API.Data;
using MyMakas.API.DTOs;
using MyMakas.API.Models;

namespace MyMakas.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SlotsController : ControllerBase
{
    private static readonly TimeOnly WorkStart = new(12, 0);
    private static readonly TimeOnly WorkEnd = new(20, 30);
    private static readonly int SlotMinutes = 30;

    private readonly AppDbContext _db;

    public SlotsController(AppDbContext db) => _db = db;

    /// <summary>
    /// GET /api/slots?date=YYYY-MM-DD
    /// O günün tüm slotlarını ve doluluk durumunu döner.
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> GetSlots([FromQuery] string date)
    {
        if (!DateOnly.TryParse(date, out var parsedDate))
            return BadRequest("Geçersiz tarih formatı. YYYY-MM-DD kullanın.");

        // O güne ait aktif randevuları çek
        var bookedSlots = await _db.Appointments
            .Where(a => a.Date == parsedDate && a.Status == AppointmentStatus.Active)
            .Select(a => a.TimeSlot)
            .ToListAsync();

        var slots = GenerateSlots(parsedDate, bookedSlots);
        return Ok(slots);
    }

    private static List<SlotDto> GenerateSlots(DateOnly date, List<TimeOnly> bookedSlots)
    {
        var slots = new List<SlotDto>();
        var current = WorkStart;

        while (current <= WorkEnd)
        {
            slots.Add(new SlotDto
            {
                Time = current.ToString("HH:mm"),
                IsAvailable = !bookedSlots.Contains(current)
            });
            current = current.AddMinutes(SlotMinutes);
        }

        return slots;
    }
}
