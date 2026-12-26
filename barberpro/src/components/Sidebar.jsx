import {
  LayoutDashboard, Calendar, Users, CircleUser, Scissors,
  CreditCard, Clock, Bell, Settings,
} from 'lucide-react'

const MENU = [
  ['Dashboard', LayoutDashboard], ['Agenda', Calendar], ['Clientes', Users],
  ['Barbeiros', CircleUser], ['Serviços', Scissors], ['Pagamentos', CreditCard],
  ['Horários', Clock], ['Campanhas', Bell], ['Definições', Settings],
  ['Meu Perfil', CircleUser],
]

export default function Sidebar({ page, onChange }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <strong>BarberProStudio</strong>
        <small>Barbearia Demo</small>
      </div>
      <nav>
        {MENU.map(([label, Icon]) => (
          <button
            key={label}
            className={page === label ? 'active' : ''}
            onClick={() => onChange(label)}
          >
            <Icon size={18} /> {label}
          </button>
        ))}
      </nav>
    </aside>
  )
}