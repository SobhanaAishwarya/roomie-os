import { useState } from 'react'
import Modal from '../common/Modal'
import Input from '../common/Input'
import Textarea from '../common/Textarea'
import Select from '../common/Select'
import Button from '../common/Button'
import { MAINTENANCE_PRIORITIES } from '../../services/maintenanceService'
import { minLength } from '../../utils/validators'

export default function MaintenanceFormModal({ open, onClose, onSubmit }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [location, setLocation] = useState('')
  const [priority, setPriority] = useState('medium')
  const [error, setError] = useState('')

  const reset = () => {
    setTitle('')
    setDescription('')
    setLocation('')
    setPriority('medium')
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!minLength(title, 2)) return setError('Describe the issue in a few words.')
    onSubmit({ title, description, location, priority })
    reset()
    onClose()
  }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} title="Report an issue">
      <form onSubmit={handleSubmit} noValidate>
        <Input label="Issue" placeholder="e.g. Bathroom tap leaking" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea label="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <div className="form-row">
          <Input label="Location" placeholder="e.g. Common bathroom" value={location} onChange={(e) => setLocation(e.target.value)} />
          <Select label="Priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
            {MAINTENANCE_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </Select>
        </div>
        {error && <p className="field-error">{error}</p>}
        <Button type="submit" fullWidth>Report issue</Button>
      </form>
    </Modal>
  )
}
