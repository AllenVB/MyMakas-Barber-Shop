import { useState, useEffect } from 'react'
import { getAdminReservations, cancelReservation, formatDate, SERVICE_LABELS } from '../services/api'

export default function AdminPanel({ onClose }) {
  const [reservations, setReservations] = useState([])
  const [filterDate, setFilterDate] = useState(formatDate(new Date()))
  const [loading, setLoading] = useState(false)
  const [cancellingId, setCancellingId] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const data = await getAdminReservations(filterDate || null)
      setReservations(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [filterDate])

  const handleCancel = async (id) => {
    if (!window.confirm('Bu randevuyu iptal etmek istediğinize emin misiniz?')) return
    setCancellingId(id)
    try {
      await cancelReservation(id)
      await load()
    } catch (err) {
      alert(err.message)
    } finally {
      setCancellingId(null)
    }
  }

  const activeReservations = reservations.filter((r) => r.status === 'Active')
  const cancelledReservations = reservations.filter((r) => r.status === 'Cancelled')

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 overflow-y-auto">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-barber-card border border-barber-border rounded-2xl shadow-2xl w-full max-w-3xl p-6 z-10 mb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold font-serif text-white">Admin Paneli</h2>
            <p className="text-gray-500 text-sm">Günlük randevu yönetimi</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors text-3xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Tarih Filtresi */}
        <div className="flex items-center gap-3 mb-6">
          <label className="text-gray-400 text-sm whitespace-nowrap">Tarih Filtrele:</label>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="bg-barber-dark border border-barber-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-gold-500"
          />
          <button
            onClick={() => setFilterDate('')}
            className="text-sm text-gray-500 hover:text-gold-400 transition-colors"
          >
            Tümünü Göster
          </button>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-green-400 font-medium">{activeReservations.length} aktif</span>
            <span className="text-gray-600">|</span>
            <span className="text-gray-500">{cancelledReservations.length} iptal</span>
          </div>
        </div>

        {/* Tablo */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : reservations.length === 0 ? (
          <div className="text-center py-12 text-gray-600">
            <p className="text-4xl mb-3">📅</p>
            <p>Bu tarih için randevu bulunamadı.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-barber-border">
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Tarih</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Saat</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Müşteri</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Telefon</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Hizmet</th>
                  <th className="text-left py-2 px-3 text-gray-500 font-medium">Durum</th>
                  <th className="py-2 px-3" />
                </tr>
              </thead>
              <tbody>
                {reservations.map((r) => (
                  <tr
                    key={r.id}
                    className={`border-b border-barber-border/50 hover:bg-barber-border/20 transition-colors ${
                      r.status === 'Cancelled' ? 'opacity-40' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 text-gray-300">
                      {r.date.split('-').reverse().join('.')}
                    </td>
                    <td className="py-2.5 px-3 text-gold-400 font-medium">{r.timeSlot}</td>
                    <td className="py-2.5 px-3 text-white">{r.customerName}</td>
                    <td className="py-2.5 px-3 text-gray-400">{r.phoneNumber}</td>
                    <td className="py-2.5 px-3 text-gray-300">
                      {SERVICE_LABELS[r.serviceType] ?? r.serviceType}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          r.status === 'Active'
                            ? 'bg-green-900/40 text-green-400'
                            : 'bg-gray-900/40 text-gray-500'
                        }`}
                      >
                        {r.status === 'Active' ? 'Aktif' : 'İptal'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {r.status === 'Active' && (
                        <button
                          onClick={() => handleCancel(r.id)}
                          disabled={cancellingId === r.id}
                          className="text-red-500 hover:text-red-400 transition-colors text-xs disabled:opacity-50"
                        >
                          {cancellingId === r.id ? '...' : 'İptal Et'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
