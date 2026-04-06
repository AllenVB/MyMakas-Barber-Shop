import Calendar from 'react-calendar'

export default function AppCalendar({ value, onChange }) {
  const today = new Date()
  // 60 gün sonraya kadar seçilebilir
  const maxDate = new Date(today)
  maxDate.setDate(today.getDate() + 60)

  return (
    <div className="w-full">
      <Calendar
        value={value}
        onChange={onChange}
        minDate={today}
        maxDate={maxDate}
        locale="tr-TR"
        // Pazar da dahil her gün açık
        showNeighboringMonth={false}
        calendarType="gregory"
      />
    </div>
  )
}
