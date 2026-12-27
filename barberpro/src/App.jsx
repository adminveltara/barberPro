import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Agenda from './components/Agenda'
import {
  DashboardPage,
  ClientsPage,
  BarbersPage,
  ServicesPage,
  PaymentsPage,
  HoursPage,
} from './pages/OtherPages'

const PAGES = {
  Dashboard: DashboardPage,
  Agenda,
  Clientes: ClientsPage,
  Barbeiros: BarbersPage,
  'Serviços': ServicesPage,
  Pagamentos: PaymentsPage,
  'Horários': HoursPage,
}

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const Page = PAGES[page]

  return (
    <div className="layout">
      <Sidebar page={page} onChange={setPage} />
      <main className="content">
        <Page />
      </main>
    </div>
  )
}