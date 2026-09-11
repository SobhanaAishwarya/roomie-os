import { useState, useEffect } from 'react'
import Modal from '../common/Modal'
import Input from '../common/Input'
import Select from '../common/Select'
import Button from '../common/Button'
import { isPositiveNumber } from '../../utils/validators'

export default function MarkPaidModal({ bill, onClose, onSubmit, members }) {
  const [actualAmount, setActualAmount] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (bill) {
      setActualAmount(String(bill.amount))
      setPaidBy(bill.responsibleId)
      setError('')
    }
  }, [bill])

  if (!bill) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!isPositiveNumber(actualAmount)) return setError('Enter an amount greater than zero.')
    onSubmit(bill, { actualAmount, paidBy })
    onClose()
  }

  return (
    <Modal open={!!bill} onClose={onClose} title={`Mark "${bill.name}" as paid`}>
      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Amount paid (₹)"
          type="number"
          min="0"
          step="0.01"
          value={actualAmount}
          onChange={(e) => setActualAmount(e.target.value)}
          hint="This creates a linked expense split equally across the household."
        />
        <Select label="Paid by" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
        </Select>
        {error && <p className="field-error">{error}</p>}
        <Button type="submit" fullWidth>Confirm payment</Button>
      </form>
    </Modal>
  )
}
