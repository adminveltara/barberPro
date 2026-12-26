import { BARBERS } from '../data/mock'

export default function BarberTabs({ selected, onSelect, bookings }) {
  return (
    <div className="tabs">
      {['Geral', ...BARBERS].map((name) => {
        const count = bookings.filter((b) => name === 'Geral' || b.barber === name).length
        return (
          <button
            key={name}
            className={selected === name ? 'active' : ''}
            onClick={() => onSelect(name)}
          >
            {name} {count > 0 && <span className="badge">{count}</span>}
          </button>
        )
      })}
    </div>
  )
}