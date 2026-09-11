import { useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useSettlements } from '../hooks/useSettlements'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Select from '../components/common/Select'
import Input from '../components/common/Input'
import Avatar from '../components/common/Avatar'
import EmptyState from '../components/common/EmptyState'
import { CheckIcon, HandshakeIcon, TrashIcon } from '../components/common/icons'
import { formatCurrency, formatDate } from '../utils/formatters'

export default function Settlements() {
  const { members } = useHousehold()
  const { balances, suggestions, settlements, recordSettlement, removeSettlement } = useSettlements()
  const toast = useToast()
  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Unknown'

  const [manualFrom, setManualFrom] = useState('')
  const [manualTo, setManualTo] = useState('')
  const [manualAmount, setManualAmount] = useState('')
  const [error, setError] = useState('')

  const submitManual = (e) => {
    e.preventDefault()
    if (!manualFrom || !manualTo) return setError('Choose both people.')
    if (manualFrom === manualTo) return setError('Choose two different people.')
    const amt = Number(manualAmount)
    if (!amt || amt <= 0) return setError('Enter an amount greater than zero.')
    recordSettlement({ from: manualFrom, to: manualTo, amount: amt })
    setManualFrom('')
    setManualTo('')
    setManualAmount('')
    setError('')
    toast.success('Settlement recorded')
  }

  return (
    <div className="page-stack">
      <PageHeader title="Settlements" subtitle="Who owes whom, simplified to the fewest payments." />

      <Card>
        <h2 className="section-heading">Balances</h2>
        <div className="balances-grid">
          {members.map((m) => {
            const b = balances[m.userId] || { paid: 0, owed: 0, balance: 0 }
            const settled = Math.abs(b.balance) < 0.005
            const isOwed = b.balance > 0
            return (
              <div key={m.userId} className={`balance-card ${settled ? 'balance-settled' : isOwed ? 'balance-positive' : 'balance-negative'}`}>
                <div className="balance-card-header">
                  <Avatar name={m.name} />
                  <div className="balance-name">{m.name}</div>
                </div>
                <div className="balance-amount">
                  {settled ? 'Settled up' : isOwed ? `Gets back ${formatCurrency(b.balance)}` : `Owes ${formatCurrency(-b.balance)}`}
                </div>
                <div className="balance-detail">Paid {formatCurrency(b.paid)} · Share {formatCurrency(b.owed)}</div>
              </div>
            )
          })}
        </div>
      </Card>

      <Card>
        <h2 className="section-heading">
          <span className="section-icon"><HandshakeIcon /></span>
          Suggested payments
        </h2>
        {suggestions.length === 0 ? (
          <p className="empty-hint all-settled"><CheckIcon width={16} height={16} /> Everyone is settled up.</p>
        ) : (
          <ul className="settlement-list">
            {suggestions.map((t, i) => (
              <li key={`${t.from}-${t.to}-${i}`} className="settlement-item">
                <span><strong>{nameOf(t.from)}</strong> pays <strong>{nameOf(t.to)}</strong> {formatCurrency(t.amount)}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    recordSettlement({ from: t.from, to: t.to, amount: t.amount })
                    toast.success('Marked as settled')
                  }}
                >
                  Mark as settled
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="section-heading">Record a payment</h2>
        <form className="inline-form" onSubmit={submitManual}>
          <Select value={manualFrom} onChange={(e) => setManualFrom(e.target.value)}>
            <option value="">From…</option>
            {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
          </Select>
          <Select value={manualTo} onChange={(e) => setManualTo(e.target.value)}>
            <option value="">To…</option>
            {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
          </Select>
          <Input type="number" min="0" step="0.01" placeholder="Amount (₹)" value={manualAmount} onChange={(e) => setManualAmount(e.target.value)} />
          <Button type="submit">Record</Button>
        </form>
        {error && <p className="field-error">{error}</p>}
      </Card>

      <Card>
        <h2 className="section-heading">Settlement history</h2>
        {settlements.length === 0 ? (
          <EmptyState icon={<HandshakeIcon />} title="No settlements yet" description="Recorded payments will show up here." />
        ) : (
          <ul className="settlement-list">
            {settlements.map((s) => (
              <li key={s.id} className="settlement-item">
                <span>
                  <strong>{nameOf(s.from)}</strong> paid <strong>{nameOf(s.to)}</strong> {formatCurrency(s.amount)}
                  <span className="text-muted"> · {formatDate(s.date)}</span>
                </span>
                <button type="button" className="icon-button" onClick={() => removeSettlement(s.id)} aria-label="Undo settlement">
                  <TrashIcon width={16} height={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
