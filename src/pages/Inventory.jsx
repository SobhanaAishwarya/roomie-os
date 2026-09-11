import { useState } from 'react'
import { useInventory } from '../hooks/useInventory'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Badge from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import { BoxIcon, PlusCircleIcon, TrashIcon } from '../components/common/icons'
import { minLength } from '../utils/validators'

const STATUS_TONE = { available: 'positive', low: 'warning', out: 'negative' }
const STATUS_LABEL = { available: 'Available', low: 'Low', out: 'Out of stock' }

export default function Inventory() {
  const { inventory, getStatus, addItem, setQuantity, deleteItem } = useInventory()
  const toast = useToast()

  const [item, setItem] = useState('')
  const [quantity, setQuantity_] = useState('1')
  const [unit, setUnit] = useState('unit')
  const [minQuantity, setMinQuantity] = useState('1')
  const [error, setError] = useState('')

  const handleAdd = (e) => {
    e.preventDefault()
    if (!minLength(item, 1)) return setError('Enter an item name.')
    addItem({ item, quantity, unit, minQuantity })
    setItem('')
    setQuantity_('1')
    setError('')
    toast.success(`${item} added to inventory`)
  }

  return (
    <div className="page-stack">
      <PageHeader title="Shared inventory" subtitle="Track the household essentials." />

      <Card>
        <h2 className="section-heading">
          <span className="section-icon"><PlusCircleIcon /></span>
          Add an item
        </h2>
        <form className="grocery-form" onSubmit={handleAdd}>
          <Input placeholder="Item name" value={item} onChange={(e) => setItem(e.target.value)} />
          <Input type="number" min="0" step="0.1" placeholder="Quantity" value={quantity} onChange={(e) => setQuantity_(e.target.value)} />
          <Input placeholder="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} />
          <Input type="number" min="0" step="0.1" placeholder="Min quantity" value={minQuantity} onChange={(e) => setMinQuantity(e.target.value)} />
          <Button type="submit">Add</Button>
        </form>
        {error && <p className="field-error">{error}</p>}
      </Card>

      <Card>
        <h2 className="section-heading">
          <span className="section-icon"><BoxIcon /></span>
          Stock levels
        </h2>
        {inventory.length === 0 ? (
          <EmptyState icon={<BoxIcon />} title="No items tracked" description="Add rice, oil, gas, or cleaning supplies to keep tabs on stock." />
        ) : (
          <ul className="inventory-list">
            {inventory.map((i) => {
              const status = getStatus(i)
              return (
                <li key={i.id} className="inventory-item">
                  <div>
                    <strong>{i.item}</strong>
                    <span className="text-muted"> · {i.quantity} {i.unit} (min {i.minQuantity})</span>
                  </div>
                  <div className="inventory-item-actions">
                    <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
                    <button type="button" className="qty-btn" onClick={() => setQuantity(i, Math.max(0, i.quantity - 1))}>−</button>
                    <span className="qty-value">{i.quantity}</span>
                    <button type="button" className="qty-btn" onClick={() => setQuantity(i, i.quantity + 1)}>+</button>
                    <button type="button" className="icon-button" onClick={() => deleteItem(i.id)} aria-label="Remove item">
                      <TrashIcon width={16} height={16} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>
    </div>
  )
}
