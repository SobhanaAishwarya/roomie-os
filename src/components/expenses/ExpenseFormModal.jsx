import { useState } from 'react'
import Modal from '../common/Modal'
import Input from '../common/Input'
import Select from '../common/Select'
import Button from '../common/Button'
import { EXPENSE_CATEGORIES } from '../../services/expenseService'
import { validateSplit } from '../../utils/calculations'

const SPLIT_METHODS = [
  { value: 'equal', label: 'Equal' },
  { value: 'exact', label: 'Exact amounts' },
  { value: 'percentage', label: 'Percentage' },
  { value: 'shares', label: 'Shares' },
]

const emptyDetails = (ids, value) => Object.fromEntries(ids.map((id) => [id, value]))

export default function ExpenseFormModal({ open, onClose, onSubmit, members }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [paidBy, setPaidBy] = useState(members[0]?.userId || '')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [participantsOverride, setParticipantsOverride] = useState(null)
  const [splitMethod, setSplitMethod] = useState('equal')
  const [splitDetails, setSplitDetails] = useState({})
  const [error, setError] = useState('')

  const participants = participantsOverride ?? members.map((m) => m.userId)
  const effectivePaidBy = members.some((m) => m.userId === paidBy) ? paidBy : members[0]?.userId || ''

  const toggleParticipant = (id) => {
    const current = participantsOverride ?? members.map((m) => m.userId)
    setParticipantsOverride(current.includes(id) ? current.filter((p) => p !== id) : [...current, id])
  }

  const fillEqually = () => {
    if (splitMethod === 'percentage') setSplitDetails(emptyDetails(participants, (100 / participants.length).toFixed(2)))
    else if (splitMethod === 'shares') setSplitDetails(emptyDetails(participants, '1'))
    else if (splitMethod === 'exact' && amount) setSplitDetails(emptyDetails(participants, (Number(amount) / participants.length).toFixed(2)))
  }

  const reset = () => {
    setTitle('')
    setAmount('')
    setCategory(EXPENSE_CATEGORIES[0])
    setDate(new Date().toISOString().slice(0, 10))
    setNotes('')
    setParticipantsOverride(null)
    setSplitMethod('equal')
    setSplitDetails({})
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return setError('Enter a description.')
    const numericAmount = Number(amount)
    const validationError = validateSplit({ amount: numericAmount, participants, splitMethod, splitDetails })
    if (validationError) return setError(validationError)

    const result = onSubmit({
      title: title.trim(),
      amount: numericAmount,
      category,
      paidBy: effectivePaidBy,
      participants,
      splitMethod,
      splitDetails: splitMethod === 'equal' ? {} : Object.fromEntries(participants.map((id) => [id, Number(splitDetails[id]) || 0])),
      date: new Date(date).toISOString(),
      notes,
    })
    if (result?.ok === false) return setError(result.error)
    reset()
    onClose()
  }

  const remaining = (() => {
    if (splitMethod === 'exact') {
      const sum = participants.reduce((s, id) => s + (Number(splitDetails[id]) || 0), 0)
      return `Remaining: ${(Number(amount || 0) - sum).toFixed(2)} of ${Number(amount || 0).toFixed(2)}`
    }
    if (splitMethod === 'percentage') {
      const sum = participants.reduce((s, id) => s + (Number(splitDetails[id]) || 0), 0)
      return `Remaining: ${(100 - sum).toFixed(2)}% of 100%`
    }
    if (splitMethod === 'shares') {
      return `Total shares: ${participants.reduce((s, id) => s + (Number(splitDetails[id]) || 0), 0)}`
    }
    return null
  })()

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title="Add an expense" size="lg">
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <Input label="Description" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Dinner at the cafe" />
          <Input label="Amount (₹)" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <div className="form-row">
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="form-row">
          <Select label="Paid by" value={effectivePaidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>{m.name}</option>
            ))}
          </Select>
          <Select label="Split method" value={splitMethod} onChange={(e) => setSplitMethod(e.target.value)}>
            {SPLIT_METHODS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </Select>
        </div>

        <fieldset className="participants-field">
          <legend>Participants</legend>
          <div className="participants-grid">
            {members.map((m) => (
              <label key={m.userId} className="participant-row">
                <span className="participant-check">
                  <input type="checkbox" checked={participants.includes(m.userId)} onChange={() => toggleParticipant(m.userId)} />
                  {m.name}
                </span>
                {splitMethod !== 'equal' && participants.includes(m.userId) && (
                  <input
                    type="number"
                    className="split-detail-input"
                    min="0"
                    step="0.01"
                    placeholder={splitMethod === 'percentage' ? '%' : splitMethod === 'shares' ? 'shares' : '₹'}
                    value={splitDetails[m.userId] ?? ''}
                    onChange={(e) => setSplitDetails((prev) => ({ ...prev, [m.userId]: e.target.value }))}
                  />
                )}
              </label>
            ))}
          </div>
          {splitMethod !== 'equal' && (
            <div className="split-helper">
              <span className="remaining-hint">{remaining}</span>
              <Button type="button" variant="ghost" size="sm" onClick={fillEqually}>Fill equally</Button>
            </div>
          )}
        </fieldset>

        <Input label="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />

        {error && <p className="field-error">{error}</p>}
        <Button type="submit" fullWidth>Add expense</Button>
      </form>
    </Modal>
  )
}
