import { useMemo } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import { useHousehold } from '../context/HouseholdContext'
import { useSettlements } from '../hooks/useSettlements'
import { useChores } from '../hooks/useChores'
import { useExpenses } from '../hooks/useExpenses'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Avatar from '../components/common/Avatar'
import Badge from '../components/common/Badge'
import StatCard from '../components/common/StatCard'
import { formatCurrency, formatDate } from '../utils/formatters'
import { WalletIcon, ListChecksIcon, ScaleIcon, HandshakeIcon } from '../components/common/icons'

const ROLE_TONE = { owner: 'accent', admin: 'info', member: 'neutral' }

export default function MemberProfile() {
  const { memberId } = useParams()
  const { members } = useHousehold()
  const { balances, settlements } = useSettlements()
  const { chores, getAssignee, getStatus } = useChores()
  const { expenses } = useExpenses()

  const member = members.find((m) => m.userId === memberId)
  const myExpenses = useMemo(() => expenses.filter((e) => e.paidBy === memberId), [expenses, memberId])
  const myChores = useMemo(() => chores.filter((c) => getAssignee(c) === memberId), [chores, memberId])
  const mySettlements = useMemo(
    () => settlements.filter((s) => s.from === memberId || s.to === memberId),
    [settlements, memberId]
  )

  if (!member) return <Navigate to="/members" replace />

  const balance = balances[memberId] || { paid: 0, owed: 0, balance: 0 }
  const completedChores = myChores.filter((c) => getStatus(c) === 'done').length
  const pendingChores = myChores.length - completedChores
  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Unknown'

  return (
    <div className="page-stack">
      <PageHeader
        title={
          <span className="profile-header-title">
            <Avatar name={member.name} size={36} /> {member.name}
          </span>
        }
        subtitle={<Badge tone={ROLE_TONE[member.role]}>{member.role}</Badge>}
      />

      <div className="stat-grid">
        <StatCard icon={<WalletIcon />} label="Total paid" value={balance.paid} format={formatCurrency} />
        <StatCard
          icon={<ScaleIcon />}
          label="Net balance"
          value={balance.balance}
          format={(v) => formatCurrency(Math.abs(v))}
          tone={balance.balance > 0.5 ? 'positive' : balance.balance < -0.5 ? 'negative' : undefined}
          sublabel={balance.balance > 0.5 ? 'Owed to them' : balance.balance < -0.5 ? 'They owe' : 'Settled up'}
        />
        <StatCard icon={<ListChecksIcon />} label="Chores completed" value={completedChores} />
        <StatCard icon={<ListChecksIcon />} label="Chores pending" value={pendingChores} />
      </div>

      <Card>
        <h2 className="section-heading">
          <span className="section-icon"><HandshakeIcon /></span>
          Settlement history
        </h2>
        {mySettlements.length === 0 ? (
          <p className="empty-hint">No settlements recorded yet.</p>
        ) : (
          <ul className="settlement-list">
            {mySettlements.map((s) => (
              <li key={s.id} className="settlement-item">
                <span>
                  <strong>{nameOf(s.from)}</strong> paid <strong>{nameOf(s.to)}</strong> {formatCurrency(s.amount)}
                </span>
                <span className="text-muted">{formatDate(s.date)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card>
        <h2 className="section-heading">Recent expenses paid</h2>
        {myExpenses.length === 0 ? (
          <p className="empty-hint">No expenses paid yet.</p>
        ) : (
          <ul className="mini-list">
            {myExpenses.slice(0, 6).map((e) => (
              <li key={e.id} className="mini-list-item">
                <span>{e.title}</span>
                <strong>{formatCurrency(e.amount)}</strong>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
