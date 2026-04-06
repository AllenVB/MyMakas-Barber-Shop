using Microsoft.EntityFrameworkCore;
using MyMakas.API.Models;

namespace MyMakas.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Appointment> Appointments => Set<Appointment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Appointment>(entity =>
        {
            entity.HasKey(e => e.Id);

            // Race condition önlemi: aynı gün+saat için tek kayıt
            entity.HasIndex(e => new { e.Date, e.TimeSlot })
                  .IsUnique()
                  .HasFilter("\"Status\" = 0"); // sadece aktif randevular unique

            entity.Property(e => e.CustomerName).HasMaxLength(100).IsRequired();
            entity.Property(e => e.PhoneNumber).HasMaxLength(20).IsRequired();
            entity.Property(e => e.ServiceType).HasConversion<string>();
            entity.Property(e => e.Status).HasConversion<string>();
        });
    }
}
