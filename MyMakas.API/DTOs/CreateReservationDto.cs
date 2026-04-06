using System.ComponentModel.DataAnnotations;
using MyMakas.API.Models;

namespace MyMakas.API.DTOs;

public class CreateReservationDto
{
    [Required]
    public DateOnly Date { get; set; }

    [Required]
    public TimeOnly TimeSlot { get; set; }

    [Required]
    [MaxLength(100)]
    public string CustomerName { get; set; } = null!;

    [Required]
    [MaxLength(20)]
    [Phone]
    public string PhoneNumber { get; set; } = null!;

    public ServiceType ServiceType { get; set; } = ServiceType.Hair;
}
