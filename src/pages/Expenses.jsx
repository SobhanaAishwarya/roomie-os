import { useMemo, useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useExpenses } from '../hooks/useExpenses'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Select from '../components/common/Select'
import Badge from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import ExpenseFormModal from '../components/expenses/ExpenseFormModal'
import { EXPENSE_CATEGORIES } from '../services/expenseService'
import { getExpenseSharesPaise as computeShares, toRupees } from '../utils/calculations'
import { formatCurrency, formatDate } from '../utils/formatters'
import { PlusCircleIcon, TrashIcon, WalletIcon } from '../components/common/icons'

const SPLIT_LABELS = { equal: 'Equal', exact: 'Exact', percentage: 'Percentage', shares: 'Shares' }

export default function Expenses() {
  const { members } = useHousehold()
  const { expenses, addExpense, deleteExpense } = useExpenses()
  const toast = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [memberFilter, setMemberFilter] = useState('all')
  const [sort, setSort] = useState('date-desc')

  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Unknown'

  const filtered = useMemo(() => {
    let list = expenses.slice()
    if (categoryFilter !== 'all') list = list.filter((e) => e.category === categoryFilter)
    if (memberFilter !== 'all') list = list.filter((e) => e.paidBy === memberFilter || e.participants.includes(memberFilter))
    switch (sort) {
      case 'amount-desc':
        list.sort((a, b) => b.amount - a.amount)
        break
      case 'amount-asc':
        list.sort((a, b) => a.amount - b.amount)
        break
      case 'date-asc':
        list.sort((a, b) => new Date(a.date) - new Date(b.date))
        break
      default:
        list.sort((a, b) => new Date(b.date) - new Date(a.date))
    }
    return list
  }, [expenses, categoryFilter, memberFilter, sort])

  const handleSubmit = (payload) => {
    const result = addExpense(payload)
    if (result.ok) toast.success('Expense added')
    return result
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Expenses"
        subtitle={`${expenses.length} expense${expenses.length === 1 ? '' : 's'} logged`}
        action={
          <Button icon={<PlusCircleIcon width={16} height={16} />} onClick={() => setFormOpen(true)}>
            Add expense
          </Button>
        }
      />

      <Card>
        <div className="filter-row">
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="all">All categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Select value={memberFilter} onChange={(e) => setMemberFilter(e.target.value)}>
            <option value="all">Everyone</option>
            {members.map((m) => (
              <option key={m.userId} value={m.userId}>{m.name}</option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="amount-desc">Amount: high to low</option>
            <option value="amount-asc">Amount: low to high</option>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<WalletIcon />}
            title="No expenses match"
            description={expenses.length === 0 ? 'Add your first shared expense to get started.' : 'Try a different filter.'}
          />
        ) : (
          <ul className="expense-list">
            {filtered.map((expense) => {
              const shares = computeShares(expense)
              return (
                <li key={expense.id} className="expense-item">
                  <div className="expense-item-header">
                    <div>
                      <strong>{expense.title}</strong>
                      <span className="expense-meta">
                        {' '}
                        · {formatCurrency(expense.amount)} · paid by {nameOf(expense.paidBy)} · {formatDate(expense.date)}
                      </span>
                      <div style={{ marginTop: 4 }}>
                        <Badge tone="neutral">{expense.category}</Badge>{' '}
                        <Badge tone="accent">{SPLIT_LABELS[expense.splitMethod]}</Badge>
                      </div>
                    </div>
                    <button type="button" className="icon-button" onClick={() => setConfirmDeleteId(expense.id)} aria-label="Delete expense">
                      <TrashIcon width={16} height={16} />
                    </button>
                  </div>
                  <ul className="expense-shares">
                    {expense.participants.map((id) => (
                      <li key={id}>
                        {nameOf(id)}: {formatCurrency(toRupees(shares[id] || 0))}
                      </li>
                    ))}
                  </ul>
                  {expense.notes && <p className="text-muted" style={{ marginTop: 6 }}>{expense.notes}</p>}
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <ExpenseFormModal open={formOpen} onClose={() => setFormOpen(false)} onSubmit={handleSubmit} members={members} />
      <ConfirmDialog
        open={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        title="Delete this expense?"
        message="Balances will be recalculated once it's removed."
        onConfirm={() => {
          deleteExpense(confirmDeleteId)
          toast.success('Expense deleted')
        }}
      />
    </div>
  )
}
