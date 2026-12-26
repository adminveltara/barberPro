import { useEffect, useState } from 'react'
import { INITIAL_BOOKINGS, OPEN, CLOSE } from '../data/mock'

const KEY = 'barberpro:bookings'

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? INITIAL_BOOKINGS
  } catch {
    return INITIAL_BOOKINGS
  }
}

export default function useBookings() {
  const [bookings, setBookings] = useState(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(bookings))
  }, [bookings])

  // devolve a mensagem de erro, ou null se guardou
  const save = (booking) => {
    if (!booking.client?.trim()) return 'Escreva o nome do cliente.'
    if (!booking.barber) return 'Selecione um barbeiro.'
    if (!Number.isFinite(booking.start) || booking.start < OPEN) return 'Horário de marcação inválido.'
    if (!Number.isFinite(booking.duration) || booking.duration < 1) return 'Selecione um serviço válido.'
    const end = booking.start + booking.duration
    if (end > CLOSE) return 'O serviço passa da hora de fecho.'

    const clash = bookings.some(
      (b) =>
        b.id !== booking.id &&
        b.date === booking.date &&
        b.barber === booking.barber &&
        booking.start < b.start + b.duration &&
        end > b.start
    )
    if (clash) return `${booking.barber} já tem uma marcação nesse horário.`

    setBookings((list) => [...list.filter((b) => b.id !== booking.id), booking])
    return null
  }

  const remove = (id) => setBookings((list) => list.filter((b) => b.id !== id))

  return { bookings, save, remove }
}