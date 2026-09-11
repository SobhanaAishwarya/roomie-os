import { useState } from 'react'
import Modal from '../common/Modal'
import Input from '../common/Input'
import Select from '../common/Select'
import Textarea from '../common/Textarea'
import Button from '../common/Button'
import { CHORE_PRIORITIES } from '../../services/choreService'
import { minLength } from '../../utils/validators'

export default function ChoreFormModal({ open, onClose, onSubmit, members }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState('')
  const [recurring, setRecurring] = useState(true)
  const [assignedTo, setAssignedTo] = useState(members[0]?.userId || '')
  const [error, setError] = useState('')

  const reset = () => {
    setTitle('')
    setDescription('')
    setPriority('medium')
    setDueDate('')
    setRecurring(true)
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!minLength(title, 2)) return setError('Give the chore a title.')
    onSubmit({
      title,
      description,
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      recurring: { enabled: recurring },
      rotationGroup: recurring ? members.map((m) => m.userId) : [],
      assignedTo: recurring ? null : assignedTo,
    })
    reset()
    onClose()
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title="Add a chore">
      <form onSubmit={handleSubmit} noValidate>
        <Input label="Chore title" placeholder="e.g. Kitchen cleanup" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea label="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="form-row">
          <Select label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {CHORE_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </Select>
          {!recurring && <Input label="Due date (optional)" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />}
        </div>
        <label className="checkbox-row">
          <input type="checkbox" checked={recurring} onChange={(e) => setRecurring(e.target.checked)} />
          Rotate weekly across the whole household
        </label>
        {!recurring && (
          <Select label="Assign to" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
            {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
          </Select>
        )}
        {error && <p className="field-error">{error}</p>}
        <Button type="submit" fullWidth>Add chore</Button>
      </form>
    </Modal>
  )
}
