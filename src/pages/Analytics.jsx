import { useMemo, useState } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts'
import { useHousehold } from '../context/HouseholdContext'
import { getExpenses, getCategoryBreakdown, getTotalSpent } from '../services/expenseService'
import { getExpenseSharesPaise, toRupees } from '../utils/calculations'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Select from '../components/common/Select'
import ProgressBar from '../components/common/ProgressBar'
import EmptyState from '../components/common/EmptyState'
import { BarChartIcon } from '../components/common/icons'
import { formatCurrency } from '../utils/formatters'

const COLORS = ['#ff5a3c', '#ffb238', '#e5432a', '#3b6ea5', '#2f9e6e', '#a8763e', '#c2185b', '#0891b2', '#6b7280']

const RANGE_OPTIONS = [
  { value: 'this-month', label: 'This month' },
  { value: 'last-month', label: 'Last month' },
  { value: 'last-3-months', label: 'Last 3 months' },
]

function rangeToDates(range) {
  const now = new Date()
  if (range === 'this-month') {
    return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: now }
  }
  if (range === 'last-month') {
    return { from: new Date(now.getFullYear(), now.getMonth() - 1, 1), to: new Date(now.getFullYear(), now.getMonth(), 0) }
  }
  return { from: new Date(now.getFullYear(), now.getMonth() - 2, 1), to: now }
}

export default function Analytics() {
  const { household, members, refreshTick } = useHousehold()
  const [range, setRange] = useState('last-3-months')

  const { from, to } = rangeToDates(range)

  const categoryData = useMemo(
    () => getCategoryBreakdown(household.id, { from, to }),
    [household, refreshTick, range]
  )

  const memberData = useMemo(() => {
    const expenses = getExpenses(household.id).filter((e) => new Date(e.date) >= from && new Date(e.date) <= to)
    return members.map((m) => {
      let paid = 0
      let share = 0
      expenses.forEach((e) => {
        if (e.paidBy === m.userId) paid += e.amount
        const shares = getExpenseSharesPaise(e)
        if (shares[m.userId]) share += toRupees(shares[m.userId])
      })
      return { name: m.name, Paid: Math.round(paid), Share: Math.round(share) }
    })
  }, [household, members, refreshTick, range])

  const monthlyTrend = useMemo(() => {
    const now = new Date()
    return Array.from({ length: 3 }).map((_, i) => {
      const monthIndex = now.getMonth() - (2 - i)
      const monthStart = new Date(now.getFullYear(), monthIndex, 1)
      const monthEnd = new Date(now.getFullYear(), monthIndex + 1, 0)
      return {
        name: monthStart.toLocaleDateString('en-IN', { month: 'short' }),
        Spent: Math.round(getTotalSpent(household.id, { from: monthStart, to: monthEnd })),
      }
    })
  }, [household, refreshTick])

  const totalSpent = categoryData.reduce((s, c) => s + c.amount, 0)
  const budget = household.monthlyBudget || 0
  const thisMonthSpent = getTotalSpent(household.id, { from: new Date(new Date().getFullYear(), new Date().getMonth(), 1) })

  return (
    <div className="page-stack">
      <PageHeader
        title="Analytics"
        subtitle="Where the household's money goes."
        action={
          <Select value={range} onChange={(e) => setRange(e.target.value)}>
            {RANGE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        }
      />

      <div className="analytics-grid">
        <Card>
          <h2 className="section-heading">
            <span className="section-icon"><BarChartIcon /></span>
            Spending by category
          </h2>
          {categoryData.length === 0 ? (
            <EmptyState icon={<BarChartIcon />} title="No expenses in this range" />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" nameKey="category" innerRadius={60} outerRadius={90} paddingAngle={2}>
                    {categoryData.map((entry, i) => (
                      <Cell key={entry.category} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
              <ul className="legend-list">
                {categoryData.map((c, i) => (
                  <li key={c.category}>
                    <span className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                    {c.category} <strong>{formatCurrency(c.amount)}</strong>
                    <span className="text-muted"> ({Math.round((c.amount / totalSpent) * 100)}%)</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>

        <Card>
          <h2 className="section-heading">Spending trend (last 3 months)</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="Spent" fill="#ff5a3c" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h2 className="section-heading">Contribution by member</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={memberData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
              <YAxis stroke="var(--text-muted)" fontSize={12} />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Legend />
              <Bar dataKey="Paid" fill="#ff5a3c" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Share" fill="#ffb238" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card>
          <h2 className="section-heading">Budget usage</h2>
          {budget > 0 ? (
            <>
              <div className="budget-row">
                <strong>{formatCurrency(thisMonthSpent)}</strong>
                <span className="text-muted"> / {formatCurrency(budget)} this month</span>
              </div>
              <ProgressBar value={thisMonthSpent} max={budget} />
              <p className="budget-remaining">
                {thisMonthSpent > budget ? `${formatCurrency(thisMonthSpent - budget)} over budget` : `${formatCurrency(budget - thisMonthSpent)} remaining`}
              </p>
              {thisMonthSpent / budget >= 0.9 && <p className="field-error">You've used {Math.round((thisMonthSpent / budget) * 100)}% of this month's budget.</p>}
            </>
          ) : (
            <EmptyState title="No budget set" description="Set one in Settings to see usage here." />
          )}
        </Card>
      </div>
    </div>
  )
}
