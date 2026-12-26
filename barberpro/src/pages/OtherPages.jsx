import { useState } from 'react'
import { INITIAL_DATA } from '../data/mock'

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
  const paid = payments
    .filter((payment) => payment.status === 'Pago')
    .reduce((sum, payment) => sum + payment.amount, 0)

  return (
    <>
      <h1>Dashboard</h1>
      <p className="subtitle">Resumo da barbearia</p>
      <div className="stat-grid">
        <div className="stat-card"><span>Clientes</span><strong>{clients.length}</strong></div>
        <div className="stat-card"><span>Barbeiros</span><strong>{barbers.length}</strong></div>
        <div className="stat-card"><span>Serviços</span><strong>{services.length}</strong></div>
        <div className="stat-card"><span>Receita paga</span><strong>{formatBRL(paid)}</strong></div>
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
