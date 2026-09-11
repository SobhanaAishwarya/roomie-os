import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useHousehold } from '../context/HouseholdContext'
import { useSettlements } from '../hooks/useSettlements'
import { useBills } from '../hooks/useBills'
import { useChores } from '../hooks/useChores'
import { useGroceries } from '../hooks/useGroceries'
import { useMaintenance } from '../hooks/useMaintenance'
import { useActivity } from '../hooks/useActivity'
import { getTotalSpent, getCategoryBreakdown } from '../services/expenseService'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import StatCard from '../components/common/StatCard'
import ProgressBar from '../components/common/ProgressBar'
import Badge from '../components/common/Badge'
import Button from '../components/common/Button'
import Avatar from '../components/common/Avatar'
import EmptyState from '../components/common/EmptyState'
import ActivityFeed from '../components/dashboard/ActivityFeed'
import { formatCurrency, formatDate, daysUntil } from '../utils/formatters'
import {
  WalletIcon,
  ScaleIcon,
  ListChecksIcon,
  WrenchIcon,
  PlusCircleIcon,
  ReceiptIcon,
  CartIcon,
} from '../components/common/icons'

const BILL_TONE = { overdue: 'negative', 'due-soon': 'warning', upcoming: 'neutral', paid: 'positive' }

function startOfMonth() {
  const d = new Date()
  d.setDate(1)
  d.setHours(0, 0, 0, 0)
  return d
}

export default function Dashboard() {
  const { user } = useAuth()
  const { household, members, refreshTick } = useHousehold()
  const { myBalance } = useSettlements()
  const { bills, getStatus } = useBills()
  const { chores, getAssignee, getStatus: getChoreStatus } = useChores()
  const { groceries } = useGroceries()
  const { issues } = useMaintenance()
  const { activities } = useActivity(8)
  const navigate = useNavigate()

  const monthSpent = useMemo(
    () => (household ? getTotalSpent(household.id, { from: startOfMonth() }) : 0),
    [household, refreshTick]
  )
  const categoryBreakdown = useMemo(
    () => (household ? getCategoryBreakdown(household.id, { from: startOfMonth() }).slice(0, 3) : []),
    [household, refreshTick]
  )

  const upcomingBills = useMemo(
    () =>
      bills
        .filter((b) => getStatus(b) !== 'paid')
        .sort((a, b) => new Date(a.nextDueDate) - new Date(b.nextDueDate))
        .slice(0, 4),
    [bills]
  )

  const myPendingChores = useMemo(
    () => chores.filter((c) => getAssignee(c) === user.id && getChoreStatus(c) !== 'done').slice(0, 4),
    [chores, user.id]
  )

  const pendingGroceries = groceries.filter((g) => !g.purchased).length
  const openIssues = issues.filter((i) => i.status !== 'resolved').length
  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Someone'

  const budget = household.monthlyBudget || 0

  return (
    <div className="page-stack">
      <PageHeader title={`Welcome back, ${user.name.split(' ')[0]}`} subtitle={household.name} />

      <div className="stat-grid">
        <StatCard
          icon={<WalletIcon />}
          label="Spent this month"
          value={monthSpent}
          format={(v) => formatCurrency(v)}
        />
        <StatCard
          icon={<ScaleIcon />}
          label="Your balance"
          value={myBalance}
          format={(v) => formatCurrency(Math.abs(v))}
          tone={myBalance > 0.5 ? 'positive' : myBalance < -0.5 ? 'negative' : undefined}
          sublabel={myBalance > 0.5 ? 'You are owed' : myBalance < -0.5 ? 'You owe' : 'Settled up'}
        />
        <StatCard icon={<ListChecksIcon />} label="Your pending chores" value={myPendingChores.length} />
        <StatCard icon={<WrenchIcon />} label="Open maintenance issues" value={openIssues} />
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-col">
          <Card>
            <div className="section-heading-row">
              <h2 className="section-heading">
                <span className="section-icon">
                  <WalletIcon />
                </span>
                Monthly budget
              </h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/analytics')}>
                View analytics
              </Button>
            </div>
            {budget > 0 ? (
              <>
                <div className="budget-row">
                  <strong>{formatCurrency(monthSpent)}</strong>
                  <span className="text-muted"> / {formatCurrency(budget)}</span>
                </div>
                <ProgressBar value={monthSpent} max={budget} />
                <p className="budget-remaining">
                  {monthSpent > budget
                    ? `${formatCurrency(monthSpent - budget)} over budget`
                    : `${formatCurrency(budget - monthSpent)} remaining`}
                </p>
                {categoryBreakdown.length > 0 && (
                  <ul className="category-breakdown">
                    {categoryBreakdown.map((c) => (
                      <li key={c.category}>
                        <span>{c.category}</span>
                        <strong>{formatCurrency(c.amount)}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <EmptyState
                title="No budget set"
                description="Set a monthly budget in Settings to track spending against it."
                action={
                  <Button size="sm" onClick={() => navigate('/settings')}>
                    Set a budget
                  </Button>
                }
              />
            )}
          </Card>

          <Card>
            <h2 className="section-heading">
              <span className="section-icon">
                <ReceiptIcon />
              </span>
              Upcoming bills
            </h2>
            {upcomingBills.length === 0 ? (
              <EmptyState icon={<ReceiptIcon />} title="No bills due" description="You're all caught up on bills." />
            ) : (
              <ul className="mini-list">
                {upcomingBills.map((bill) => {
                  const status = getStatus(bill)
                  const days = daysUntil(bill.nextDueDate)
                  return (
                    <li key={bill.id} className="mini-list-item">
                      <div>
                        <strong>{bill.name}</strong>
                        <div className="text-muted">{formatCurrency(bill.amount)}</div>
                      </div>
                      <Badge tone={BILL_TONE[status]}>
                        {status === 'overdue' ? `${Math.abs(days)}d overdue` : status === 'due-soon' ? `Due in ${days}d` : formatDate(bill.nextDueDate)}
                      </Badge>
                    </li>
                  )
                })}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="section-heading">Quick actions</h2>
            <div className="quick-actions">
              <Button variant="secondary" icon={<PlusCircleIcon width={16} height={16} />} onClick={() => navigate('/expenses')}>
                Add expense
              </Button>
              <Button variant="secondary" icon={<ReceiptIcon width={16} height={16} />} onClick={() => navigate('/bills')}>
                Add bill
              </Button>
              <Button variant="secondary" icon={<ListChecksIcon width={16} height={16} />} onClick={() => navigate('/chores')}>
                Add chore
              </Button>
              <Button variant="secondary" icon={<CartIcon width={16} height={16} />} onClick={() => navigate('/groceries')}>
                Add grocery
              </Button>
              <Button variant="secondary" icon={<WrenchIcon width={16} height={16} />} onClick={() => navigate('/maintenance')}>
                Report issue
              </Button>
            </div>
          </Card>
        </div>

        <div className="dashboard-col">
          <Card>
            <h2 className="section-heading">
              <span className="section-icon">
                <ListChecksIcon />
              </span>
              Your chores this week
            </h2>
            {myPendingChores.length === 0 ? (
              <EmptyState icon={<ListChecksIcon />} title="Nothing assigned" description="You have no pending chores right now." />
            ) : (
              <ul className="mini-list">
                {myPendingChores.map((c) => (
                  <li key={c.id} className="mini-list-item">
                    <span>{c.title}</span>
                    <Badge tone={c.priority === 'high' ? 'negative' : c.priority === 'low' ? 'neutral' : 'warning'}>{c.priority}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="section-heading">Household</h2>
            <div className="avatar-stack">
              {members.map((m) => (
                <Avatar key={m.userId} name={m.name} />
              ))}
            </div>
            <p className="text-muted" style={{ marginTop: 10 }}>
              {pendingGroceries} item{pendingGroceries === 1 ? '' : 's'} on the grocery list
            </p>
          </Card>

          <Card>
            <h2 className="section-heading">Recent activity</h2>
            <ActivityFeed activities={activities} nameOf={nameOf} />
          </Card>
        </div>
      </div>
    </div>
  )
}
