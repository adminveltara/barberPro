import { useEffect, useState } from 'react'
import BarberTabs from '../components/BarberTabs'
import Toolbar from '../components/Toolbar'
import Calendar from '../components/Calendar'
import BookingModal from '../components/BookingModal'
import useBookings from '../hooks/useBookings'
import { BARBERS } from '../data/mock'
import { addDays, startOfWeek, toKey } from '../utils/date'

const INITIAL_DATE = new Date()

export default function Agenda() {
  const { bookings, save, remove } = useBookings()
  const [barber, setBarber] = useState('Geral')
  const [view, setView] = useState('week')
  const [date, setDate] = useState(INITIAL_DATE)
  const [editing, setEditing] = useState(null)
  const [now, setNow] = useState(INITIAL_DATE)

  // atualiza a linha da hora atual a cada minuto
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(id)
  }, [])

  const days = view === 'day'
    ? [date]
    : Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(date), i))

  const keys = days.map(toKey)
  const inPeriod = bookings.filter((b) => keys.includes(b.date))
  const visible = inPeriod.filter((b) => barber === 'Geral' || b.barber === barber)

  const newBooking = (day, start) =>
    setEditing({
      date: day, start, duration: 30, client: '',
      barber: barber === 'Geral' ? BARBERS[0] : barber,
    })

  const moveBooking = (id, day, start) => {
    const booking = bookings.find((b) => b.id === id)
    if (!booking) return
    const message = save({ ...booking, date: day, start })
    if (message) alert(message)
  }

  return (
    <>
      <h1>Agenda</h1>
      <p className="subtitle">Gerir marcações e horários</p>
      <BarberTabs selected={barber} onSelect={setBarber} bookings={inPeriod} />
      <Toolbar
        days={days}
        view={view}
        onView={setView}
        onMove={(dir) => setDate(addDays(date, dir * (view === 'week' ? 7 : 1)))}
        onToday={() => setDate(new Date())}
      />
      <Calendar
        days={days}
        bookings={visible}
        now={now}
        onNew={newBooking}
        onEdit={setEditing}
        onMove={moveBooking}
      />
      {editing && (
        <BookingModal
          booking={editing}
          onSave={save}
          onDelete={remove}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}