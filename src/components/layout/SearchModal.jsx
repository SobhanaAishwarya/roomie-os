import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from '../common/Modal'
import { useHousehold } from '../../context/HouseholdContext'
import { useExpenses } from '../../hooks/useExpenses'
import { useBills } from '../../hooks/useBills'
import { useChores } from '../../hooks/useChores'
import { useGroceries } from '../../hooks/useGroceries'
import { useMaintenance } from '../../hooks/useMaintenance'
import { SearchIcon, WalletIcon, ReceiptIcon, ListChecksIcon, CartIcon, WrenchIcon, UsersIcon } from '../common/icons'

const matches = (text, query) => (text || '').toLowerCase().includes(query.toLowerCase())

export default function SearchModal({ open, onClose }) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { members } = useHousehold()
  const { expenses } = useExpenses()
  const { bills } = useBills()
  const { chores } = useChores()
  const { groceries } = useGroceries()
  const { issues } = useMaintenance()

  const results = useMemo(() => {
    if (query.trim().length < 2) return null
    return {
      Expenses: { Icon: WalletIcon, route: '/expenses', items: expenses.filter((e) => matches(e.title, query) || matches(e.category, query)) },
      Bills: { Icon: ReceiptIcon, route: '/bills', items: bills.filter((b) => matches(b.name, query)) },
      Chores: { Icon: ListChecksIcon, route: '/chores', items: chores.filter((c) => matches(c.title, query)) },
      Groceries: { Icon: CartIcon, route: '/groceries', items: groceries.filter((g) => matches(g.item, query)) },
      Maintenance: { Icon: WrenchIcon, route: '/maintenance', items: issues.filter((i) => matches(i.title, query)) },
      Members: { Icon: UsersIcon, route: '/members', items: members.filter((m) => matches(m.name, query)) },
    }
  }, [query, expenses, bills, chores, groceries, issues, members])

  const goTo = (route) => {
    navigate(route)
    onClose()
    setQuery('')
  }

  return (
    <Modal open={open} onClose={onClose} title="Search RoomieOS">
      <div className="search-input-wrap">
        <SearchIcon width={16} height={16} />
        <input
          autoFocus
          placeholder="Search expenses, bills, chores, groceries, issues, members…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {results && (
        <div className="search-results">
          {Object.entries(results).every(([, v]) => v.items.length === 0) && <p className="empty-hint">No matches found.</p>}
          {Object.entries(results).map(
            ([label, { Icon, route, items }]) =>
              items.length > 0 && (
                <div key={label} className="search-group">
                  <span className="search-group-label">
                    <Icon width={14} height={14} /> {label}
                  </span>
                  {items.slice(0, 4).map((item) => (
                    <button key={item.id} type="button" className="search-result" onClick={() => goTo(route)}>
                      {item.title || item.name || item.item}
                    </button>
                  ))}
                </div>
              )
          )}
        </div>
      )}
    </Modal>
  )
}
