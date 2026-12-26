import { Lock, Plus, GripVertical } from 'lucide-react'
import { OPEN, CLOSE, SLOT, CLOSED_DAYS } from '../data/mock'
import { toKey, toTime } from '../utils/date'

const SLOTS = Array.from({ length: (CLOSE - OPEN) / SLOT }, (_, i) => OPEN + i * SLOT)
const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export default function Calendar({ days, bookings, now, onNew, onEdit, onMove }) {
  const today = toKey(now)
  const nowMin = now.getHours() * 60 + now.getMinutes()
  const columns = { gridTemplateColumns: `90px repeat(${days.length}, minmax(110px, 1fr))` }

  return (
    <div className="calendar">
      <div className="row head" style={columns}>
        <div />
        {days.map((d) => {
          const key = toKey(d)
          const total = bookings.filter((b) => b.date === key).length
          return (
            <div key={key} className={key === today ? 'day today' : 'day'}>
              <small>{WEEKDAYS[d.getDay()]}</small>
              <b>{d.getDate()}</b>
              {total > 0 && <span className="badge">{total}</span>}
            </div>
          )
        })}
      </div>

      {SLOTS.map((time) => (
        <div key={time} className="row" style={columns}>
          <div className="time">{toTime(time)}</div>
          {days.map((d) => {
            const date = toKey(d)
            const closed = CLOSED_DAYS.includes(d.getDay())
            const past = date < today || (date === today && time + SLOT <= nowMin)
            const blocked = closed || past
            const here = bookings.filter(
              (b) => b.date === date && b.start < time + SLOT && b.start + b.duration > time
            )
            const isNow = date === today && nowMin >= time && nowMin < time + SLOT

            return (
              <div
                key={date}
                className={blocked ? 'cell blocked' : 'cell'}
                onDragOver={(e) => !blocked && e.preventDefault()}
                onDrop={(e) => onMove(e.dataTransfer.getData('id'), date, time)}
              >
                {isNow && (
                  <div className="now" style={{ top: `${((nowMin - time) / SLOT) * 100}%` }} />
                )}
                {blocked ? (
                  <span className="lock"><Lock size={11} /> {closed ? 'Fechado' : 'Passado'}</span>
                ) : (
                  <button className="new" onClick={() => onNew(date, time)}>
                    <Plus size={12} /> Nova Marcação
                  </button>
                )}
                {here.map((b) =>
                  b.start === time ? (
                    <div
                      key={b.id}
                      className="card"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('id', b.id)}
                      onClick={() => onEdit(b)}
                    >
                      <GripVertical size={12} />
                      <strong>{b.barber}</strong>
                      <span>{b.client}</span>
                      <small>{toTime(b.start)} - {toTime(b.start + b.duration)}</small>
                    </div>
                  ) : (
                    <div key={b.id} className="ghost" onClick={() => onEdit(b)}>
                      {b.client} ({toTime(b.start)} - {toTime(b.start + b.duration)})
                    </div>
                  )
                )}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}