import { addDays, startOfWeek, toKey } from '../utils/date'

export const SLOT = 15 // minutos
export const OPEN = 540
export const CLOSE = 1200
export const CLOSED_DAYS = [0]
export const BARBERS = ['Barbeiro Demo', 'Gomes', 'Jorge', 'Tiago']
export const SERVICES = [
  { name: 'Corte', minutes: 30 },
  { name: 'Barba', minutes: 15 },
  { name: 'Corte + Barba', minutes: 45 },
]

const monday = startOfWeek(new Date())
const day = (n) => toKey(addDays(monday, n))
const booking = (id, d, start, duration, barber, client, service) => ({
  id, date: day(d), start, duration, barber, client, service,
})

export const INITIAL_BOOKINGS = [
  booking('1', 0, 675, 45, 'Tiago', 'Tiago Gomes', 'Corte + Barba'),
  booking('2', 2, 720, 45, 'Tiago', 'Tiago Gomes', 'Corte + Barba'),
  booking('3', 3, 705, 45, 'Tiago', 'Rui Costa', 'Corte + Barba'),
  booking('4', 4, 690, 30, 'Gomes', 'Ana Silva', 'Corte'),
  booking('5', 5, 600, 30, 'Barbeiro Demo', 'João Melo', 'Corte'),
]

const named = (...names) => names.map((name, i) => ({ id: String(i + 1), name }))

export const INITIAL_DATA = {
  barbers: named('Barbeiro Demo', 'Gomes', 'Jorge', 'Tiago').map((b) => ({ ...b, phone: '' })),
  services: [
    { id: '1', name: 'Corte', minutes: 30, price: 12 },
    { id: '2', name: 'Barba', minutes: 15, price: 8 },
    { id: '3', name: 'Corte + Barba', minutes: 45, price: 18 },
  ],
  clients: named('Tiago Gomes', 'Rui Costa', 'Ana Silva', 'João Melo').map((c) => ({
    ...c, phone: '', email: '',
  })),
  payments: [
    { id: '1', date: day(0), client: 'Tiago Gomes', amount: 18, method: 'Pix', status: 'Pago' },
    { id: '2', date: day(2), client: 'Rui Costa', amount: 18, method: 'Dinheiro', status: 'Pendente' },
  ],
  campaigns: [
    { id: '1', name: 'Ano Novo', message: 'Marque já o seu corte de fim de ano!', status: 'Rascunho' },
  ],
  // índice = dia da semana (0 = domingo)
  hours: Array.from({ length: 7 }, (_, i) => ({ open: i !== 0, from: '09:00', to: '20:00' })),
  settings: { shop: 'Barbearia Demo', phone: '', address: '', currency: 'BRL' },
  profile: { name: 'Barbeiro Demo', email: '', phone: '' },
}