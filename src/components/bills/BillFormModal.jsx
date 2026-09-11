import { useState } from 'react'
import Modal from '../common/Modal'
import Input from '../common/Input'
import Select from '../common/Select'
import Button from '../common/Button'
import { BILL_FREQUENCIES, BILL_CATEGORIES } from '../../services/billService'
import { isPositiveNumber, minLength } from '../../utils/validators'

export default function BillFormModal({ open, onClose, onSubmit, members }) {
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(BILL_CATEGORIES[0])
  const [frequency, setFrequency] = useState('monthly')
  const [nextDueDate, setNextDueDate] = useState(new Date().toISOString().slice(0, 10))
  const [responsibleId, setResponsibleId] = useState(members[0]?.userId || '')
  const [error, setError] = useState('')

  const reset = () => {
    setName('')
    setAmount('')
    setCategory(BILL_CATEGORIES[0])
    setFrequency('monthly')
    setNextDueDate(new Date().toISOString().slice(0, 10))
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!minLength(name, 2)) return setError('Give the bill a name.')
    if (!isPositiveNumber(amount)) return setError('Enter an amount greater than zero.')
    onSubmit({
      name,
      amount,
      category,
      frequency,
      nextDueDate: new Date(nextDueDate).toISOString(),
      responsibleId: responsibleId || members[0]?.userId,
      participants: members.map((m) => m.userId),
    })
    reset()
    onClose()
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title="Add a recurring bill">
      <form onSubmit={handleSubmit} noValidate>
        <Input label="Bill name" placeholder="e.g. Rent, Internet, Electricity" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="form-row">
          <Input label="Amount (₹)" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} hint="For variable bills like electricity, enter your best estimate - you can adjust it each time you mark it paid." />
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {BILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <div className="form-row">
          <Select label="Frequency" value={frequency} onChange={(e) => setFrequency(e.target.value)}>
            {BILL_FREQUENCIES.map((f) => <option key={f} value={f}>{f === 'custom' ? 'One-off / variable' : f}</option>)}
          </Select>
          <Input label="Next due date" type="date" value={nextDueDate} onChange={(e) => setNextDueDate(e.target.value)} />
        </div>
        <Select label="Responsible for paying" value={responsibleId} onChange={(e) => setResponsibleId(e.target.value)}>
          {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
        </Select>
        {error && <p className="field-error">{error}</p>}
        <Button type="submit" fullWidth>Add bill</Button>
      </form>
    </Modal>
  )
}
