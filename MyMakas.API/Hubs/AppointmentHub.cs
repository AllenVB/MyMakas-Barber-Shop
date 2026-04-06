using Microsoft.AspNetCore.SignalR;

namespace MyMakas.API.Hubs;

/// <summary>
/// SignalR Hub: randevu alındığında tüm bağlı istemcilere bildirim gönderir.
/// </summary>
public class AppointmentHub : Hub
{
    /// <summary>
    /// Belirli bir tarihin slot listesini güncellemek için istemcilere sinyal gönderir.
    /// Controller'dan çağrılır.
    /// </summary>
    public static async Task NotifySlotUpdated(IHubContext<AppointmentHub> hubContext, string date, string timeSlot)
    {
        await hubContext.Clients.All.SendAsync("SlotBooked", new { date, timeSlot });
    }
}
