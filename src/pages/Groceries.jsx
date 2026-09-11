import { useMemo, useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useGroceries } from '../hooks/useGroceries'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Select from '../components/common/Select'
import Badge from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import { GROCERY_CATEGORIES, GROCERY_PRIORITIES } from '../services/groceryService'
import { CartIcon, PlusCircleIcon, TrashIcon } from '../components/common/icons'
import { minLength } from '../utils/validators'

const PRIORITY_TONE = { high: 'negative', medium: 'warning', low: 'neutral' }

export default function Groceries() {
  const { members } = useHousehold()
  const { groceries, addItem, markPurchased, unmarkPurchased, deleteItem } = useGroceries()
  const toast = useToast()

  const [item, setItem] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [unit, setUnit] = useState('unit')
  const [category, setCategory] = useState(GROCERY_CATEGORIES[0])
  const [priority, setPriority] = useState('medium')
  const [error, setError] = useState('')

  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Someone'
  const pending = useMemo(() => groceries.filter((g) => !g.purchased), [groceries])
  const purchased = useMemo(() => groceries.filter((g) => g.purchased), [groceries])

  const handleAdd = (e) => {
    e.preventDefault()
    if (!minLength(item, 1)) return setError('Enter an item name.')
    addItem({ item, quantity, unit, category, priority })
    setItem('')
    setQuantity('1')
    setError('')
    toast.success(`${item} added to the list`)
  }

  return (
    <div className="page-stack">
      <PageHeader title="Groceries" subtitle={`${pending.length} item${pending.length === 1 ? '' : 's'} to buy`} />

      <Card>
        <h2 className="section-heading">
          <span className="section-icon"><PlusCircleIcon /></span>
          Add an item
        </h2>
        <form className="grocery-form" onSubmit={handleAdd}>
          <Input placeholder="Item name" value={item} onChange={(e) => setItem(e.target.value)} />
          <Input type="number" min="1" placeholder="Qty" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
          <Input placeholder="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} />
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            {GROCERY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
            {GROCERY_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </Select>
          <Button type="submit">Add</Button>
        </form>
        {error && <p className="field-error">{error}</p>}
      </Card>

      <Card>
        <h2 className="section-heading">Shopping list</h2>
        {pending.length === 0 ? (
          <EmptyState icon={<CartIcon />} title="Nothing to buy" description="Your grocery list is empty." />
        ) : (
          <ul className="grocery-list">
            {pending.map((g) => (
              <li key={g.id} className="grocery-item">
                <label className="grocery-checkbox">
                  <input type="checkbox" checked={false} onChange={() => { markPurchased(g.id); toast.success(`${g.item} marked as bought`) }} />
                  <span>
                    <strong>{g.item}</strong> · {g.quantity} {g.unit}
                  </span>
                </label>
                <div className="grocery-item-meta">
                  <Badge tone="neutral">{g.category}</Badge>
                  <Badge tone={PRIORITY_TONE[g.priority]}>{g.priority}</Badge>
                  <span className="text-muted">added by {nameOf(g.addedBy)}</span>
                  <button type="button" className="icon-button" onClick={() => deleteItem(g.id)} aria-label="Remove item">
                    <TrashIcon width={14} height={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {purchased.length > 0 && (
        <Card>
          <h2 className="section-heading">Already bought</h2>
          <ul className="grocery-list">
            {purchased.map((g) => (
              <li key={g.id} className="grocery-item grocery-item-purchased">
                <label className="grocery-checkbox">
                  <input type="checkbox" checked onChange={() => unmarkPurchased(g.id)} />
                  <span>
                    {g.item} · {g.quantity} {g.unit}
                  </span>
                </label>
                <span className="text-muted">bought by {nameOf(g.purchasedBy)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
