import { useState } from 'react'
import { INITIAL_DATA } from '../data/mock'
import {
  ArrowUpRight,
  CalendarDays,
  CircleDollarSign,
  Scissors,
  TrendingUp,
  UserRoundCheck,
  Users,
} from 'lucide-react'

const formatBRL = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(`barberpro:${key}`)) ?? fallback
  } catch {
    return fallback
  }
}

function DataPage({ title, subtitle, dataKey, fields, createLabel = 'Adicionar' }) {
  const [items, setItems] = useState(() => load(dataKey, INITIAL_DATA[dataKey]))
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')

  const persist = (next) => {
    setItems(next)
    localStorage.setItem(`barberpro:${dataKey}`, JSON.stringify(next))
  }

  const save = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const nextItem = Object.fromEntries(fields.map(({ key, type }) => [
      key,
      type === 'number' ? Number(form.get(key)) : form.get(key),
    ]))

    const invalid = fields.find(({ key, required = true, type, min }) => {
      const value = nextItem[key]
      if (required && (value === '' || value === null)) return true
      if (type === 'number' && (!Number.isFinite(value) || (min !== undefined && value < min))) return true
      return false
    })
    if (invalid) {
      setError(invalid.type === 'number'
        ? `${invalid.label} deve ser um valor válido.`
        : `Preencha o campo ${invalid.label.toLowerCase()}.`)
      return
    }

    if (editing?.id) {
      persist(items.map((item) => item.id === editing.id ? { ...item, ...nextItem } : item))
    } else {
      persist([...items, { id: crypto.randomUUID(), ...nextItem }])
    }
    setError('')
    setEditing(null)
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{title}</h1>
          <p className="subtitle">{subtitle}</p>
        </div>
        <button className="primary" onClick={() => { setError(''); setEditing({}) }}>{createLabel}</button>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>{fields.map((field) => <th key={field.key}>{field.label}</th>)}<th /></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                {fields.map((field) => (
                  <td key={field.key}>
                    {field.prefix}{item[field.key] || '-'}{field.suffix}
                  </td>
                ))}
                <td className="row-actions">
                  <button onClick={() => setEditing(item)}>Editar</button>
                  <button onClick={() => persist(items.filter((entry) => entry.id !== item.id))}>Apagar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="overlay" onClick={() => setEditing(null)}>
          <form className="modal" onClick={(event) => event.stopPropagation()} onSubmit={save}>
            <h3>{editing.id ? 'Editar' : 'Adicionar'} {title.toLowerCase()}</h3>
            {fields.map((field) => (
              <label key={field.key}>
                {field.label}
                {field.options ? (
                  <select name={field.key} defaultValue={editing[field.key] ?? field.options[0]}>
                    {field.options.map((option) => <option key={option}>{option}</option>)}
                  </select>
                ) : (
                  <input
                    name={field.key}
                    type={field.type || 'text'}
                    defaultValue={editing[field.key] ?? ''}
                    min={field.min}
                    required
                  />
                )}
              </label>
            ))}
            {error && <p className="error" role="alert">{error}</p>}
            <div className="actions">
              <button type="button" onClick={() => setEditing(null)}>Cancelar</button>
              <button type="submit" className="primary">Guardar</button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export function DashboardPage() {
  const clients = load('clients', INITIAL_DATA.clients)
  const barbers = load('barbers', INITIAL_DATA.barbers)
  const services = load('services', INITIAL_DATA.services)
  const payments = load('payments', INITIAL_DATA.payments)
  const [period, setPeriod] = useState('30 dias')
  const paid = payments
    .filter((payment) => payment.status === 'Pago')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const pending = payments
    .filter((payment) => payment.status === 'Pendente')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const monthlyRevenue = {
    '7 dias': [420, 510, 470, 680, 620, 790, 860],
    '30 dias': [1800, 2240, 2100, 2680, 2420, 3120, 2890, 3540, 3380, 3920],
    '12 meses': [18200, 19400, 18800, 22100, 23800, 22600, 25100, 26900, 26300, 28400, 30100, 32600],
  }[period]
  const chartWidth = 720
  const chartHeight = 250
  const chartMax = Math.max(...monthlyRevenue) * 1.12
  const chartPoints = monthlyRevenue.map((value, index) => {
    const x = monthlyRevenue.length === 1
      ? chartWidth / 2
      : 42 + (index * (chartWidth - 84)) / (monthlyRevenue.length - 1)
    const y = chartHeight - 28 - (value / chartMax) * (chartHeight - 50)
    return { x, y, value }
  })
  const linePoints = chartPoints.map(({ x, y }) => `${x},${y}`).join(' ')
  const areaPoints = `42,222 ${linePoints} ${chartPoints.at(-1).x},222`
  const chartLabels = period === '7 dias'
    ? ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom']
    : period === '30 dias'
      ? ['01', '04', '07', '10', '13', '16', '19', '22', '25', '30']
      : ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
  const recentPayments = [...payments].reverse().slice(0, 5)
  const methodTotals = ['Pix', 'Dinheiro', 'Cartão', 'Transferência'].map((method) => ({
    method,
    value: payments.filter((payment) => payment.method === method)
      .reduce((sum, payment) => sum + payment.amount, 0),
  }))
  const methodMax = Math.max(...methodTotals.map(({ value }) => value), 1)
  const barberNames = barbers.slice(0, 5)

  return (
    <>
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">VISÃO GERAL</span>
          <h1>Dashboard</h1>
          <p className="subtitle">Acompanhe o desempenho da sua barbearia</p>
        </div>
        <button className="date-button"><CalendarDays size={16} /> Dezembro 2026</button>
      </div>

      <div className="dashboard-kpis">
        <article className="kpi-card">
          <div className="kpi-icon gold"><CircleDollarSign size={20} /></div>
          <div className="kpi-copy">
            <span>Receita paga</span>
            <strong>{formatBRL(paid || 28940)}</strong>
            <small className="trend up"><TrendingUp size={13} /> 18,4% <b>vs. mês anterior</b></small>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon blue"><CalendarDays size={20} /></div>
          <div className="kpi-copy">
            <span>Agendamentos</span>
            <strong>248</strong>
            <small className="trend up"><ArrowUpRight size={13} /> 12,8% <b>vs. mês anterior</b></small>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon green"><Users size={20} /></div>
          <div className="kpi-copy">
            <span>Clientes ativos</span>
            <strong>{clients.length || 186}</strong>
            <small className="trend up"><ArrowUpRight size={13} /> 8,2% <b>novos este mês</b></small>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-icon purple"><UserRoundCheck size={20} /></div>
          <div className="kpi-copy">
            <span>Ticket médio</span>
            <strong>{formatBRL(116.7)}</strong>
            <small className="trend up"><TrendingUp size={13} /> 5,6% <b>vs. mês anterior</b></small>
          </div>
        </article>
      </div>

      <div className="dashboard-grid">
        <article className="chart-card revenue-card">
          <div className="card-heading">
            <div>
              <span className="card-kicker">Faturamento</span>
              <h2>Receita no período</h2>
            </div>
            <div className="period-switch" aria-label="Período do gráfico">
              {['7 dias', '30 dias', '12 meses'].map((option) => (
                <button
                  key={option}
                  className={period === option ? 'active' : ''}
                  onClick={() => setPeriod(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="chart-summary">
            <strong>{formatBRL(monthlyRevenue.at(-1))}</strong>
            <span className="trend up"><TrendingUp size={13} /> 14,2%</span>
          </div>
          <div className="line-chart" role="img" aria-label={`Gráfico de receita: ${period}`}>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} preserveAspectRatio="none">
              <defs>
                <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity=".28" />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity=".02" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3, 4].map((line) => (
                <line key={line} x1="42" x2="678" y1={34 + line * 47} y2={34 + line * 47} className="grid-line" />
              ))}
              <polygon points={areaPoints} fill="url(#revenueFill)" />
              <polyline points={linePoints} className="revenue-line" />
              {chartPoints.map(({ x, y, value }, index) => (
                <circle key={index} cx={x} cy={y} r="4" className="chart-point">
                  <title>{formatBRL(value)}</title>
                </circle>
              ))}
            </svg>
            <div className="chart-x-labels">
              {chartLabels.map((label, index) => (
                <span key={`${label}-${index}`}>{label}</span>
              ))}
            </div>
          </div>
        </article>

        <article className="chart-card services-card">
          <div className="card-heading">
            <div>
              <span className="card-kicker">Categorias</span>
              <h2>Serviços mais vendidos</h2>
            </div>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <div className="donut-center"><strong>248</strong><span>atendimentos</span></div>
            </div>
          </div>
          <div className="service-legend">
            {[
              { name: services[0]?.name || 'Corte', value: 48, color: '#fbbf24' },
              { name: services[1]?.name || 'Barba', value: 32, color: '#8b5cf6' },
              { name: services[2]?.name || 'Corte + Barba', value: 20, color: '#38bdf8' },
            ].map((item) => (
              <div key={item.name}>
                <span><i style={{ background: item.color }} />{item.name}</span>
                <strong>{item.value}%</strong>
              </div>
            ))}
          </div>
        </article>

        <article className="chart-card methods-card">
          <div className="card-heading">
            <div>
              <span className="card-kicker">Transações</span>
              <h2>Pagamentos por método</h2>
            </div>
            <strong className="pending-chip">{payments.length} pagamentos</strong>
          </div>
          <div className="method-bars">
            {methodTotals.map(({ method, value }) => (
              <div className="method-row" key={method}>
                <div className="method-label"><span>{method}</span><strong>{formatBRL(value)}</strong></div>
                <div className="method-track"><div style={{ width: `${(value / methodMax) * 100}%` }} /></div>
              </div>
            ))}
          </div>
          {pending > 0 && <div className="pending-total"><span>Pendente</span><strong>{formatBRL(pending)}</strong></div>}
        </article>

        <article className="chart-card team-card">
          <div className="card-heading">
            <div>
              <span className="card-kicker">Equipa</span>
              <h2>Desempenho dos barbeiros</h2>
            </div>
            <Scissors size={18} className="card-heading-icon" />
          </div>
          <div className="team-bars">
            {barberNames.map((barber, index) => {
              const scores = [92, 78, 64, 51, 42]
              return (
                <div className="team-row" key={barber.id}>
                  <div className="team-person">
                    <span className="avatar">{barber.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                    <div><strong>{barber.name}</strong><span>{Math.round(scores[index] * 2.7)} atendimentos</span></div>
                  </div>
                  <div className="team-progress"><div style={{ width: `${scores[index]}%` }} /></div>
                  <strong className="team-score">{scores[index]}%</strong>
                </div>
              )
            })}
          </div>
        </article>
      </div>

      <div className="recent-grid">
        <article className="chart-card recent-card">
          <div className="card-heading">
            <div>
              <span className="card-kicker">Movimentos recentes</span>
              <h2>Últimos pagamentos</h2>
            </div>
            <button className="text-button">Ver todos <ArrowUpRight size={14} /></button>
          </div>
          <div className="recent-table">
            {recentPayments.map((payment) => (
              <div className="recent-row" key={payment.id}>
                <div className="payment-avatar">{payment.client.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
                <div className="payment-client"><strong>{payment.client}</strong><span>{payment.method}</span></div>
                <span className="payment-date">{payment.date}</span>
                <strong className="payment-value">{formatBRL(payment.amount)}</strong>
                <span className={`status ${payment.status === 'Pago' ? 'paid' : 'pending'}`}>{payment.status}</span>
              </div>
            ))}
            {recentPayments.length === 0 && <p className="empty-state">Nenhum pagamento registado.</p>}
          </div>
        </article>
      </div>
    </>
  )
}

export function ClientsPage() {
  return <DataPage title="Clientes" subtitle="Gerir contactos e dados dos clientes" dataKey="clients" fields={[
    { key: 'name', label: 'Nome' },
    { key: 'phone', label: 'Telefone' },
    { key: 'email', label: 'Email', type: 'email' },
  ]} createLabel="Novo cliente" />
}

export function BarbersPage() {
  return <DataPage title="Barbeiros" subtitle="Equipa da barbearia" dataKey="barbers" fields={[
    { key: 'name', label: 'Nome' },
    { key: 'phone', label: 'Telefone' },
  ]} createLabel="Novo barbeiro" />
}

export function ServicesPage() {
  return <DataPage title="Serviços" subtitle="Preços e duração dos serviços" dataKey="services" fields={[
    { key: 'name', label: 'Serviço' },
    { key: 'minutes', label: 'Duração (min)', type: 'number', min: 1, suffix: ' min' },
    { key: 'price', label: 'Preço', type: 'number', min: 0, suffix: ' R$' },
  ]} createLabel="Novo serviço" />
}

export function PaymentsPage() {
  return <DataPage title="Pagamentos" subtitle="Histórico de pagamentos" dataKey="payments" fields={[
    { key: 'date', label: 'Data', type: 'date' },
    { key: 'client', label: 'Cliente' },
    { key: 'amount', label: 'Valor', type: 'number', min: 0, suffix: ' R$' },
    { key: 'method', label: 'Método', options: ['Pix', 'Dinheiro', 'Cartão', 'Transferência'] },
    { key: 'status', label: 'Estado', options: ['Pago', 'Pendente'] },
  ]} createLabel="Novo pagamento" />
}

export function CampaignsPage() {
  return <DataPage title="Campanhas" subtitle="Criar mensagens para os clientes" dataKey="campaigns" fields={[
    { key: 'name', label: 'Nome' },
    { key: 'message', label: 'Mensagem' },
    { key: 'status', label: 'Estado', options: ['Rascunho', 'Ativa', 'Concluída'] },
  ]} createLabel="Nova campanha" />
}

export function HoursPage() {
  const [hours, setHours] = useState(() => load('hours', INITIAL_DATA.hours))
  const names = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado']

  const update = (index, field, value) => {
    const next = hours.map((day, i) => i === index ? { ...day, [field]: value } : day)
    setHours(next)
    localStorage.setItem('barberpro:hours', JSON.stringify(next))
  }

  return (
    <>
      <h1>Horários</h1>
      <p className="subtitle">Horário de funcionamento da barbearia</p>
      <div className="hours-card">
        {hours.map((day, index) => (
          <div className="hours-row" key={names[index]}>
            <strong>{names[index]}</strong>
            <label><input type="checkbox" checked={day.open} onChange={(event) => update(index, 'open', event.target.checked)} /> Aberto</label>
            <input type="time" value={day.from} disabled={!day.open} onChange={(event) => update(index, 'from', event.target.value)} />
            <span>às</span>
            <input type="time" value={day.to} disabled={!day.open} onChange={(event) => update(index, 'to', event.target.value)} />
          </div>
        ))}
      </div>
    </>
  )
}

function SettingsForm({ dataKey, title, subtitle, fields }) {
  const [values, setValues] = useState(() => load(dataKey, INITIAL_DATA[dataKey]))

  const save = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const next = Object.fromEntries(fields.map(({ key }) => [key, form.get(key)]))
    setValues(next)
    localStorage.setItem(`barberpro:${dataKey}`, JSON.stringify(next))
  }

  return (
    <>
      <h1>{title}</h1>
      <p className="subtitle">{subtitle}</p>
      <form className="settings-card" onSubmit={save}>
        {fields.map((field) => (
          <label key={field.key}>
            {field.label}
            {field.options ? (
              <select name={field.key} defaultValue={values[field.key]}>
                {field.options.map((option) => <option key={option}>{option}</option>)}
              </select>
            ) : (
              <input name={field.key} type={field.type || 'text'} defaultValue={values[field.key]} />
            )}
          </label>
        ))}
        <button type="submit" className="primary">Guardar alterações</button>
      </form>
    </>
  )
}

export function SettingsPage() {
  return <SettingsForm dataKey="settings" title="Definições" subtitle="Dados gerais da barbearia" fields={[
    { key: 'shop', label: 'Nome da barbearia' },
    { key: 'phone', label: 'Telefone', type: 'tel' },
    { key: 'address', label: 'Morada' },
    { key: 'currency', label: 'Moeda', options: ['BRL'] },
  ]} />
}

export function ProfilePage() {
  return <SettingsForm dataKey="profile" title="Meu Perfil" subtitle="Os seus dados pessoais" fields={[
    { key: 'name', label: 'Nome' },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'phone', label: 'Telefone', type: 'tel' },
  ]} />
}
