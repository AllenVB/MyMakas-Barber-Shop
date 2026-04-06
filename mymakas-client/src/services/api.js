import * as signalR from '@microsoft/signalr'

const BASE_URL = '/api'

// ── REST API ─────────────────────────────────────────────────────────────────

export async function getSlots(date) {
  const res = await fetch(`${BASE_URL}/slots?date=${date}`)
  if (!res.ok) throw new Error('Slotlar yüklenemedi.')
  return res.json()
}

export async function createReservation(data) {
  const res = await fetch(`${BASE_URL}/reservations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  const body = await res.text()
  if (!res.ok) {
    throw new Error(body || 'Randevu oluşturulamadı.')
  }

  try {
    return JSON.parse(body)
  } catch {
    return body
  }
}

export async function getAdminReservations(date = null) {
  const url = date
    ? `${BASE_URL}/reservations/admin?date=${date}`
    : `${BASE_URL}/reservations/admin`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Randevular yüklenemedi.')
  return res.json()
}

export async function cancelReservation(id) {
  const res = await fetch(`${BASE_URL}/reservations/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('İptal işlemi başarısız.')
}

// ── SignalR ───────────────────────────────────────────────────────────────────

let connection = null

export function createHubConnection() {
  if (connection) return connection

  connection = new signalR.HubConnectionBuilder()
    .withUrl('/hubs/appointments')
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Warning)
    .build()

  return connection
}

export async function startHubConnection(conn) {
  if (conn.state === signalR.HubConnectionState.Disconnected) {
    try {
      await conn.start()
    } catch (err) {
      console.warn('SignalR bağlantısı kurulamadı, polling moduna geçildi.', err)
    }
  }
}

// ── Yardımcı ─────────────────────────────────────────────────────────────────

export function formatDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatDisplayDate(dateStr) {
  const [y, m, d] = dateStr.split('-')
  return `${d}.${m}.${y}`
}

export const SERVICE_LABELS = {
  Hair: 'Saç',
  Beard: 'Sakal',
  Combo: 'Kombo (Saç + Sakal)',
}
