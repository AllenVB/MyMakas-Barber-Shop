using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using MyMakas.API.Data;
using MyMakas.API.DTOs;
using MyMakas.API.Hubs;
using MyMakas.API.Models;

namespace MyMakas.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReservationsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IHubContext<AppointmentHub> _hub;

    public ReservationsController(AppDbContext db, IHubContext<AppointmentHub> hub)
    {
        _db = db;
        _hub = hub;
    }

    /// <summary>
    /// POST /api/reservations
    /// Yeni randevu oluşturur. Unique constraint ile race condition önlenir.
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> CreateReservation([FromBody] CreateReservationDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        // Çalışma saatleri doğrulaması
        var workStart = new TimeOnly(12, 0);
        var workEnd = new TimeOnly(20, 30);
        if (dto.TimeSlot < workStart || dto.TimeSlot > workEnd || dto.TimeSlot.Minute % 30 != 0)
            return BadRequest("Geçersiz saat dilimi. 12:00-20:30 arası, 30 dk aralıklarla seçin.");

        // Geçmiş tarih kontrolü
        if (dto.Date < DateOnly.FromDateTime(DateTime.Today))
            return BadRequest("Geçmiş tarih için randevu alınamaz.");

        var appointment = new Appointment
        {
            Date = dto.Date,
            TimeSlot = dto.TimeSlot,
            CustomerName = dto.CustomerName.Trim(),
            PhoneNumber = dto.PhoneNumber.Trim(),
            ServiceType = dto.ServiceType,
            Status = AppointmentStatus.Active,
            CreatedAt = DateTime.UtcNow
        };

        _db.Appointments.Add(appointment);

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (ex.InnerException?.Message.Contains("unique") == true ||
                                            ex.InnerException?.Message.Contains("duplicate") == true)
        {
            // Unique constraint ihlali = slot dolu
            return Conflict("Bu saat dilimi zaten dolu. Lütfen başka bir saat seçin.");
        }

        // SignalR: tüm istemcilere slot doldu bildirimi gönder
        await _hub.Clients.All.SendAsync("SlotBooked", new
        {
            date = dto.Date.ToString("yyyy-MM-dd"),
            timeSlot = dto.TimeSlot.ToString("HH:mm")
        });

        return CreatedAtAction(nameof(GetById), new { id = appointment.Id }, MapToDto(appointment));
    }

    /// <summary>
    /// GET /api/reservations/{id}
    /// </summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var a = await _db.Appointments.FindAsync(id);
        if (a == null) return NotFound();
        return Ok(MapToDto(a));
    }

    /// <summary>
    /// GET /api/reservations/admin?date=YYYY-MM-DD
    /// Admin için tüm randevuları listeler.
    /// </summary>
    [HttpGet("admin")]
    public async Task<IActionResult> GetAdmin([FromQuery] string? date)
    {
        var query = _db.Appointments.AsQueryable();

        if (!string.IsNullOrEmpty(date) && DateOnly.TryParse(date, out var parsedDate))
            query = query.Where(a => a.Date == parsedDate);

        var results = await query
            .OrderBy(a => a.Date)
            .ThenBy(a => a.TimeSlot)
            .Select(a => MapToDto(a))
            .ToListAsync();

        return Ok(results);
    }

    /// <summary>
    /// DELETE /api/reservations/{id}
    /// Randevuyu iptal eder (soft delete).
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> Cancel(int id)
    {
        var appointment = await _db.Appointments.FindAsync(id);
        if (appointment == null) return NotFound();
        if (appointment.Status == AppointmentStatus.Cancelled)
            return BadRequest("Randevu zaten iptal edilmiş.");

        appointment.Status = AppointmentStatus.Cancelled;
        await _db.SaveChangesAsync();

        // SignalR: slot tekrar boşaldı
        await _hub.Clients.All.SendAsync("SlotCancelled", new
        {
            date = appointment.Date.ToString("yyyy-MM-dd"),
            timeSlot = appointment.TimeSlot.ToString("HH:mm")
        });

        return NoContent();
    }

    private static AppointmentDto MapToDto(Appointment a) => new()
    {
        Id = a.Id,
        Date = a.Date.ToString("yyyy-MM-dd"),
        TimeSlot = a.TimeSlot.ToString("HH:mm"),
        CustomerName = a.CustomerName,
        PhoneNumber = a.PhoneNumber,
        ServiceType = a.ServiceType.ToString(),
        Status = a.Status.ToString(),
        CreatedAt = a.CreatedAt
    };
}
