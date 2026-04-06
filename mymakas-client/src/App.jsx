import { useState } from 'react'
import AppCalendar from './components/AppCalendar'
import SlotGrid from './components/SlotGrid'
import AdminPanel from './components/AdminPanel'

export default function App() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showAdmin, setShowAdmin] = useState(false)

  const displayDate = selectedDate.toLocaleDateString('tr-TR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">

      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-white/5">
        <div className="max-w-6xl mx-auto px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center text-black font-bold text-lg shadow-lg shadow-gold-500/20">
              ✂
            </div>
            <div>
              <h1 className="text-xl font-bold font-serif text-white leading-none tracking-tight">
                My<span className="text-gold-400">Makas</span>
              </h1>
              <p className="text-[10px] text-gray-600 tracking-[0.2em] uppercase mt-0.5">Berber & Kuaför</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 bg-green-950/60 border border-green-800/40 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400">Canlı</span>
            </div>
            <button
              onClick={() => setShowAdmin(true)}
              className="text-xs text-gray-500 hover:text-gold-400 transition-colors border border-white/10 hover:border-gold-500/40 px-3 py-1.5 rounded-lg"
            >
              Admin
            </button>
          </div>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Arka plan efekti */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gold-500/5 rounded-full blur-3xl" />
          <div className="absolute top-10 left-1/4 w-1 h-1 bg-gold-400/40 rounded-full" />
          <div className="absolute top-20 right-1/3 w-1.5 h-1.5 bg-gold-400/20 rounded-full" />
        </div>

        <div className="max-w-6xl mx-auto px-5 pt-16 pb-14 text-center relative">
          <div className="inline-flex items-center gap-2 bg-gold-500/10 border border-gold-500/20 rounded-full px-4 py-1.5 mb-6">
            <span className="text-gold-400 text-xs tracking-widest uppercase font-medium">Online Randevu Sistemi</span>
          </div>
          <h2 className="text-4xl sm:text-5xl font-bold font-serif mb-4 leading-tight">
            Randevunuzu{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-400 to-yellow-300">
              Hemen Alın
            </span>
          </h2>
          <p className="text-gray-500 text-sm max-w-sm mx-auto leading-relaxed">
            Her gün <span className="text-gray-300">12:00 – 21:00</span> arası hizmetinizdeyiz.
            Takvimden gün, ardından saat seçin.
          </p>

          {/* Hizmet rozetleri */}
          <div className="flex items-center justify-center gap-2 mt-6 flex-wrap">
            {[['✂️', 'Saç'], ['🪒', 'Sakal'], ['💈', 'Kombo']].map(([icon, label]) => (
              <span key={label} className="flex items-center gap-1.5 bg-white/5 border border-white/10 rounded-full px-3 py-1 text-xs text-gray-400">
                {icon} {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Rezervasyon Alanı ──────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-5 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Takvim */}
          <div className="lg:col-span-2">
            <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-5 h-full">
              <p className="text-[11px] font-semibold text-gray-600 uppercase tracking-widest mb-4">
                01 — Gün Seç
              </p>
              <AppCalendar value={selectedDate} onChange={setSelectedDate} />
              <div className="mt-5 pt-4 border-t border-white/5 flex flex-col gap-2">
                <LegendItem color="bg-green-500" label="Boş — tıklayarak randevu al" />
                <LegendItem color="bg-red-700" label="Dolu — rezerve edilmiş" />
              </div>
            </div>
          </div>

          {/* Slotlar */}
          <div className="lg:col-span-3">
            <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-5 h-full">
              <div className="mb-5">
                <p className="text-[11px] font-semibold text-gray-600 uppercase tracking-widest mb-1">
                  02 — Saat Seç
                </p>
                <h3 className="text-white font-semibold text-lg capitalize">{displayDate}</h3>
              </div>
              <SlotGrid selectedDate={selectedDate} />
            </div>
          </div>
        </div>
      </section>

      {/* ── Hizmetler ─────────────────────────────────────────── */}
      <section className="border-t border-white/5 bg-white/[0.01]">
        <div className="max-w-6xl mx-auto px-5 py-14">
          <p className="text-[11px] font-semibold text-gray-600 uppercase tracking-widest text-center mb-8">
            Hizmetlerimiz
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ServiceCard
              icon="✂️"
              title="Saç Kesimi"
              desc="Klasik ve modern tüm kesim stilleri. Stilinize uygun öneri ve uygulama."
              badge="30 dk"
            />
            <ServiceCard
              icon="🪒"
              title="Sakal Tıraşı"
              desc="Jilet ile geleneksel ustura tıraşı, şekillendirme ve bakım."
              badge="20 dk"
            />
            <ServiceCard
              icon="💈"
              title="Kombo Paket"
              desc="Saç + sakal birlikte özel fiyata. En çok tercih edilen paketimiz."
              badge="45 dk"
              featured
            />
          </div>
        </div>
      </section>

      {/* ── İletişim & Konum ──────────────────────────────────── */}
      <section className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-5 py-14">
          <p className="text-[11px] font-semibold text-gray-600 uppercase tracking-widest text-center mb-10">
            Bize Ulaşın
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
            <ContactCard
              icon="📍"
              title="Adres"
              lines={['Bağcılar Mah. Makas Sk. No:12', 'Bağcılar / İstanbul']}
            />
            <ContactCard
              icon="📞"
              title="Telefon"
              lines={['0212 000 00 00', '0532 000 00 00']}
            />
            <ContactCard
              icon="🕐"
              title="Çalışma Saatleri"
              lines={['Her gün açık', '12:00 – 21:00']}
            />
          </div>

          {/* Harita placeholder */}
          <div className="rounded-2xl overflow-hidden border border-white/8 h-56 bg-white/[0.02] flex items-center justify-center relative">
            {/* Gerçek projede buraya Google Maps iframe gelir */}
            <div className="absolute inset-0 bg-gradient-to-br from-gold-500/5 to-transparent" />
            <div className="text-center relative z-10">
              <p className="text-4xl mb-3">🗺️</p>
              <p className="text-gray-600 text-sm">Harita yükleniyor…</p>
              <a
                href="https://maps.google.com/?q=Bağcılar+İstanbul"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs text-gold-400 hover:text-gold-300 transition-colors border border-gold-500/30 rounded-full px-3 py-1"
              >
                Google Maps'te Aç ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-6">
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-700">
          <div className="flex items-center gap-2">
            <span className="text-gold-400 font-serif font-bold">MyMakas</span>
            <span>© 2024 — Tüm hakları saklıdır.</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Her gün 12:00 – 21:00</span>
            <span className="w-1 h-1 rounded-full bg-gray-700" />
            <span>Bağcılar / İstanbul</span>
          </div>
        </div>
      </footer>

      {showAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
    </div>
  )
}

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-600">
      <span className={`w-2.5 h-2.5 rounded-sm ${color} opacity-70`} />
      {label}
    </div>
  )
}

function ServiceCard({ icon, title, desc, badge, featured }) {
  return (
    <div className={`rounded-2xl p-5 border transition-colors relative overflow-hidden ${
      featured
        ? 'bg-gold-500/8 border-gold-500/25'
        : 'bg-white/[0.02] border-white/8 hover:border-white/15'
    }`}>
      {featured && (
        <span className="absolute top-3 right-3 text-[10px] bg-gold-500 text-black font-bold px-2 py-0.5 rounded-full">
          Popüler
        </span>
      )}
      <div className="text-2xl mb-3">{icon}</div>
      <h4 className={`font-semibold text-sm mb-1 ${featured ? 'text-gold-400' : 'text-white'}`}>{title}</h4>
      <p className="text-gray-600 text-xs leading-relaxed mb-3">{desc}</p>
      <span className="text-[11px] bg-white/5 border border-white/10 rounded-full px-2.5 py-0.5 text-gray-500">
        ⏱ {badge}
      </span>
    </div>
  )
}

function ContactCard({ icon, title, lines }) {
  return (
    <div className="bg-white/[0.02] border border-white/8 rounded-2xl p-5">
      <div className="flex items-center gap-2.5 mb-3">
        <span className="text-xl">{icon}</span>
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">{title}</span>
      </div>
      {lines.map((line, i) => (
        <p key={i} className={`text-sm ${i === 0 ? 'text-white font-medium' : 'text-gray-500'}`}>
          {line}
        </p>
      ))}
    </div>
  )
}
