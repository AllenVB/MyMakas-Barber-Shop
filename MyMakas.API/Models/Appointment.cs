using System.ComponentModel.DataAnnotations;

namespace MyMakas.API.Models;

public class Appointment
{
    public int Id { get; set; }

    [Required]
    public DateOnly Date { get; set; }

    /// <summary>Slot başlangıç saati, örn: 12:00, 12:30, ..., 20:30</summary>
    [Required]
    public TimeOnly TimeSlot { get; set; }

    [Required]
    [MaxLength(100)]
    public string CustomerName { get; set; } = null!;

    [Required]
    [MaxLength(20)]
    public string PhoneNumber { get; set; } = null!;

    public ServiceType ServiceType { get; set; } = ServiceType.Hair;

    public AppointmentStatus Status { get; set; } = AppointmentStatus.Active;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public enum ServiceType
{
    Hair = 0,
    Beard = 1,
    Combo = 2
}

public enum AppointmentStatus
{
    Active = 0,
    Cancelled = 1
}
