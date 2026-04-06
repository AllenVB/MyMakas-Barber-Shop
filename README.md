# 💈 MyMakas — Berber Randevu Sistemi

Tam işlevsel, gerçek zamanlı berber randevu uygulaması.

## Teknoloji Stack

| Katman | Teknoloji |
|--------|-----------|
| Backend | ASP.NET Core 8 Web API |
| Gerçek zamanlı | SignalR (WebSocket) + polling fallback |
| Veritabanı | PostgreSQL (EF Core + Npgsql) |
| Frontend | React 18 + Vite |
| Stil | Tailwind CSS |
| Takvim | react-calendar |

---

## Kurulum

### Gereksinimler

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)
- [PostgreSQL 14+](https://www.postgresql.org/)

---

### 1. PostgreSQL Veritabanı

```bash
# PostgreSQL'e bağlan
psql -U postgres

# Veritabanı oluştur
CREATE DATABASE mymakas_db;
\q
```

---

### 2. Backend (ASP.NET Core API)

```bash
cd MyMakas/MyMakas.API
```

`appsettings.Development.json` dosyasında bağlantı bilgilerinizi güncelleyin:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=mymakas_db;Username=postgres;Password=SIFRENIZ"
  }
}
```

```bash
# Bağımlılıkları yükle ve çalıştır
dotnet restore
dotnet run
```

API `http://localhost:5000` adresinde çalışır.
Swagger UI: `http://localhost:5000/swagger`

> Migration'lar uygulama başlarken **otomatik** uygulanır.

---

### 3. Frontend (React + Vite)

```bash
cd MyMakas/mymakas-client

# Bağımlılıkları yükle
npm install

# Geliştirme sunucusu
npm run dev
```

Frontend `http://localhost:5173` adresinde çalışır.

---

## API Endpoints

| Method | URL | Açıklama |
|--------|-----|----------|
| `GET` | `/api/slots?date=YYYY-MM-DD` | O günün tüm slotları + doluluk |
| `POST` | `/api/reservations` | Yeni randevu oluştur |
| `GET` | `/api/reservations/admin` | Tüm randevuları listele |
| `GET` | `/api/reservations/admin?date=YYYY-MM-DD` | Tarihe göre filtrele |
| `DELETE` | `/api/reservations/{id}` | Randevu iptal et (soft delete) |
| `GET` | `/hubs/appointments` | SignalR WebSocket endpoint |

### POST /api/reservations — Örnek Body

```json
{
  "date": "2024-07-15",
  "timeSlot": "14:30:00",
  "customerName": "Ahmet Yılmaz",
  "phoneNumber": "05321234567",
  "serviceType": 0
}
```

`serviceType`: `0` = Saç, `1` = Sakal, `2` = Kombo

---

## SignalR Olayları

| Olay | Payload | Açıklama |
|------|---------|----------|
| `SlotBooked` | `{ date, timeSlot }` | Slot rezerve edildi |
| `SlotCancelled` | `{ date, timeSlot }` | Slot iptal edildi |

Frontend otomatik olarak bu olayları dinler ve slot listesini günceller.
Eğer SignalR bağlantısı kurulamazsa **10 saniye polling** devreye girer.

---

## Race Condition Önlemi

Aynı slota aynı anda iki kişinin rezervasyon yapmasını engellemek için:

1. **PostgreSQL Unique Index** — `(Date, TimeSlot)` çifti için benzersiz kısıt (sadece aktif randevular)
2. **409 Conflict** — Eş zamanlı çakışmada API `Conflict` döner, frontend kullanıcıya bildirim gösterir

---

## Admin Paneli

Ana sayfada sağ üstteki **Admin** butonuna tıklayın:

- Tüm randevuları listele
- Tarihe göre filtrele
- Randevu iptal et

---

## Proje Yapısı

```
MyMakas/
├── MyMakas.API/
│   ├── Controllers/
│   │   ├── SlotsController.cs         # GET /api/slots
│   │   └── ReservationsController.cs  # POST, GET, DELETE /api/reservations
│   ├── Data/
│   │   └── AppDbContext.cs            # EF Core DbContext
│   ├── DTOs/
│   │   ├── CreateReservationDto.cs
│   │   └── SlotDto.cs
│   ├── Hubs/
│   │   └── AppointmentHub.cs          # SignalR Hub
│   ├── Migrations/
│   ├── Models/
│   │   └── Appointment.cs
│   ├── Program.cs
│   └── appsettings.json
├── mymakas-client/
│   └── src/
│       ├── components/
│       │   ├── AppCalendar.jsx        # react-calendar wrapper
│       │   ├── SlotGrid.jsx           # 18 slot kartı + SignalR
│       │   ├── ReservationModal.jsx   # Rezervasyon formu
│       │   └── AdminPanel.jsx         # Admin tablosu
│       ├── services/
│       │   └── api.js                 # fetch + SignalR bağlantısı
│       └── App.jsx
├── .env.example
└── README.md
```
