namespace MyMakas.API.DTOs;

public class SlotDto
{
    public string Time { get; set; } = null!;     // "12:00", "12:30" ...
    public bool IsAvailable { get; set; }
    public string? CustomerName { get; set; }     // admin için
    public string? ServiceType { get; set; }
}

public class AppointmentDto
{
    public int Id { get; set; }
    public string Date { get; set; } = null!;
    public string TimeSlot { get; set; } = null!;
    public string CustomerName { get; set; } = null!;
    public string PhoneNumber { get; set; } = null!;
    public string ServiceType { get; set; } = null!;
    public string Status { get; set; } = null!;
    public DateTime CreatedAt { get; set; }
}
