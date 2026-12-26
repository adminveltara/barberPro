import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { formatDay } from '../utils/date'

export default function Toolbar({ days, view, onView, onMove, onToday }) {
  const first = days[0]
  const last = days[days.length - 1]

  return (
    <div className="toolbar">
      <button onClick={() => onMove(-1)} aria-label="Anterior"><ChevronLeft size={18} /></button>
      <button onClick={() => onMove(1)} aria-label="Seguinte"><ChevronRight size={18} /></button>
      <button onClick={onToday}><Calendar size={16} /> Hoje</button>
      <h2>
        {view === 'week' ? `${formatDay(first)} - ${formatDay(last)}` : formatDay(first)}{' '}
        {last.getFullYear()}
      </h2>
      <button className={view === 'day' ? 'primary' : ''} onClick={() => onView('day')}>Dia</button>
      <button className={view === 'week' ? 'primary' : ''} onClick={() => onView('week')}>Semana</button>
    </div>
  )
}