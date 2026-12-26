import { useState } from 'react'
import { BARBERS, SERVICES } from '../data/mock'
import { toTime } from '../utils/date'

export default function BookingModal({ booking, onSave, onDelete, onClose }) {
  const [form, setForm] = useState(booking)
  const [error, setError] = useState('')
  const set = (field, value) => setForm({ ...form, [field]: value })

  const submit = (e) => {
    e.preventDefault()
    if (!form.client.trim()) return setError('Escreva o nome do cliente.')
    if (!form.barber) return setError('Selecione um barbeiro.')
    if (!Number.isFinite(form.start) || form.start < 0) return setError('Horário inválido.')
    if (!Number.isFinite(form.duration) || form.duration < 1) return setError('Selecione um serviço válido.')
    const message = onSave({ ...form, id: form.id ?? crypto.randomUUID() })
    if (message) return setError(message)
    onClose()
  }

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h3>{booking.id ? 'Editar marcação' : 'Nova marcação'}</h3>
        <p className="subtitle">{form.date} às {toTime(form.start)}</p>

        <label>
          Cliente
          <input autoFocus value={form.client} onChange={(e) => set('client', e.target.value)} />
        </label>
        <label>
          Barbeiro
          <select value={form.barber} onChange={(e) => set('barber', e.target.value)}>
            {BARBERS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </label>
        <label>
          Serviço
          <select
            value={form.duration}
            onChange={(e) => {
              const selected = SERVICES.find((service) => service.minutes === Number(e.target.value))
              setForm({ ...form, duration: Number(e.target.value), service: selected?.name ?? '' })
            }}
          >
            {SERVICES.map((s) => (
              <option key={s.name} value={s.minutes}>{s.name} ({s.minutes} min)</option>
            ))}
          </select>
        </label>

        {error && <p className="error">{error}</p>}

        <div className="actions">
          {booking.id && (
            <button type="button" onClick={() => { onDelete(booking.id); onClose() }}>
              Apagar
            </button>
          )}
          <button type="button" onClick={onClose}>Cancelar</button>
          <button type="submit" className="primary">Guardar</button>
        </div>
      </form>
    </div>
  )
}