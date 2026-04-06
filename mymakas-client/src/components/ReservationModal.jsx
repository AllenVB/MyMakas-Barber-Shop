import { useState } from 'react'
import { createReservation, formatDisplayDate, SERVICE_LABELS } from '../services/api'

const SERVICE_OPTIONS = [
  { value: 0, label: 'Saç', icon: '✂️' },
  { value: 1, label: 'Sakal', icon: '🪒' },
  { value: 2, label: 'Kombo (Saç + Sakal)', icon: '💈' },
]

export default function ReservationModal({ slot, date, onClose, onSuccess }) {
  const [form, setForm] = useState({
    customerName: '',
    phoneNumber: '',
    serviceType: 0,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      await createReservation({
        date,
        timeSlot: slot + ':00', // "12:30" → "12:30:00"
        customerName: form.customerName,
        phoneNumber: form.phoneNumber,
        serviceType: form.serviceType,
      })
      onSuccess()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-barber-card border border-barber-border rounded-2xl shadow-2xl w-full max-w-md p-6 z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white font-serif">Randevu Al</h2>
            <p className="text-gold-400 text-sm mt-1">
              {formatDisplayDate(date)} — {slot}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Ad Soyad */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Ad Soyad</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder="Ahmet Yılmaz"
              className="w-full bg-barber-dark border border-barber-border rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
            />
          </div>

          {/* Telefon */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">Telefon</label>
            <input
              type="tel"
              required
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              placeholder="0532 123 45 67"
              pattern="[0-9\s\+\-\(\)]{10,20}"
              className="w-full bg-barber-dark border border-barber-border rounded-lg px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-gold-500 transition-colors"
            />
          </div>

          {/* Hizmet Türü */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Hizmet Türü</label>
            <div className="grid grid-cols-3 gap-2">
              {SERVICE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, serviceType: opt.value })}
                  className={`flex flex-col items-center gap-1 p-3 rounded-lg border transition-all text-sm ${
                    form.serviceType === opt.value
                      ? 'border-gold-500 bg-gold-500/10 text-gold-400'
                      : 'border-barber-border text-gray-400 hover:border-gray-500'
                  }`}
                >
                  <span className="text-xl">{opt.icon}</span>
                  <span>{opt.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tarih & Saat (readonly) */}
          <div className="bg-barber-dark border border-barber-border rounded-lg px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Tarih & Saat</p>
              <p className="text-white font-medium">{formatDisplayDate(date)}, {slot}</p>
            </div>
            <span className="text-gold-400 text-2xl">📅</span>
          </div>

          {/* Hata */}
          {error && (
            <div className="bg-red-900/40 border border-red-700 rounded-lg px-4 py-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Butonlar */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-lg border border-barber-border text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 rounded-lg bg-gold-500 hover:bg-gold-600 text-black font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Kaydediliyor...' : 'Randevu Al'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
