import { useState, useEffect, useCallback } from 'react'
import { getSlots, createHubConnection, startHubConnection, formatDate } from '../services/api'
import ReservationModal from './ReservationModal'

export default function SlotGrid({ selectedDate }) {
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  const dateStr = formatDate(selectedDate)

  const loadSlots = useCallback(async () => {
    setLoading(true)
    try {
      const data = await getSlots(dateStr)
      setSlots(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [dateStr])

  // Tarih değişince slotları yükle
  useEffect(() => {
    loadSlots()
  }, [loadSlots])

  // SignalR bağlantısı + polling fallback
  useEffect(() => {
    const conn = createHubConnection()

    const onSlotBooked = ({ date }) => {
      if (date === dateStr) loadSlots()
    }
    const onSlotCancelled = ({ date }) => {
      if (date === dateStr) loadSlots()
    }

    conn.on('SlotBooked', onSlotBooked)
    conn.on('SlotCancelled', onSlotCancelled)
    startHubConnection(conn)

    // Polling fallback: 10 saniyede bir yenile
    const pollInterval = setInterval(loadSlots, 10_000)

    return () => {
      conn.off('SlotBooked', onSlotBooked)
      conn.off('SlotCancelled', onSlotCancelled)
      clearInterval(pollInterval)
    }
  }, [dateStr, loadSlots])

  const handleSlotClick = (slot) => {
    if (!slot.isAvailable) return
    setSelectedSlot(slot.time)
  }

  const handleReservationSuccess = () => {
    setSelectedSlot(null)
    setSuccessMsg('Randevunuz başarıyla alındı!')
    loadSlots()
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  const availableCount = slots.filter((s) => s.isAvailable).length
  const bookedCount = slots.length - availableCount

  if (loading && slots.length === 0) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="w-8 h-8 border-2 border-gold-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <>
      {/* İstatistik bar */}
      <div className="flex items-center gap-4 mb-4 text-sm">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
          <span className="text-gray-400">{availableCount} boş</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-red-600 inline-block" />
          <span className="text-gray-400">{bookedCount} dolu</span>
        </div>
        {loading && (
          <div className="ml-auto w-4 h-4 border border-gold-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {/* Slot Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
        {slots.map((slot) => (
          <SlotCard
            key={slot.time}
            slot={slot}
            onClick={() => handleSlotClick(slot)}
          />
        ))}
      </div>

      {/* Başarı mesajı */}
      {successMsg && (
        <div className="mt-4 bg-green-900/40 border border-green-700 rounded-lg px-4 py-3 text-green-400 text-sm text-center animate-pulse">
          ✓ {successMsg}
        </div>
      )}

      {/* Rezervasyon Modal */}
      {selectedSlot && (
        <ReservationModal
          slot={selectedSlot}
          date={dateStr}
          onClose={() => setSelectedSlot(null)}
          onSuccess={handleReservationSuccess}
        />
      )}
    </>
  )
}

function SlotCard({ slot, onClick }) {
  const isAvailable = slot.isAvailable

  return (
    <button
      onClick={onClick}
      disabled={!isAvailable}
      title={isAvailable ? `${slot.time} - Boş` : `${slot.time} - Dolu`}
      className={`
        relative flex flex-col items-center justify-center
        rounded-xl py-3 px-2 text-sm font-medium
        border transition-all duration-200
        ${isAvailable
          ? 'border-green-700 bg-green-900/20 text-green-400 hover:bg-green-800/40 hover:border-green-500 cursor-pointer slot-available'
          : 'border-red-900/50 bg-red-950/20 text-red-700 cursor-not-allowed'
        }
      `}
    >
      <span className="text-base font-bold">{slot.time}</span>
      <span className="text-xs mt-0.5 opacity-75">
        {isAvailable ? 'Boş' : 'Dolu'}
      </span>
      {isAvailable && (
        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-green-500" />
      )}
    </button>
  )
}
