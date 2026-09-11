import { Link } from 'react-router-dom'
import { useHousehold } from '../context/HouseholdContext'
import { useSettlements } from '../hooks/useSettlements'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Avatar from '../components/common/Avatar'
import Badge from '../components/common/Badge'
import { formatCurrency } from '../utils/formatters'

const ROLE_TONE = { owner: 'accent', admin: 'info', member: 'neutral' }

export default function Members() {
  const { members } = useHousehold()
  const { balances } = useSettlements()

  return (
    <div className="page-stack">
      <PageHeader title="Members" subtitle={`${members.length} people in this household`} />
      <div className="members-grid">
        {members.map((m) => {
          const balance = balances[m.userId]?.balance || 0
          const settled = Math.abs(balance) < 0.5
          return (
            <Link key={m.userId} to={`/members/${m.userId}`} className="member-card-link">
              <Card className="member-card">
                <Avatar name={m.name} size={44} />
                <strong>{m.name}</strong>
                <Badge tone={ROLE_TONE[m.role]}>{m.role}</Badge>
                <span className={settled ? 'text-muted' : balance > 0 ? 'text-positive' : 'text-negative'}>
                  {settled ? 'Settled up' : balance > 0 ? `Owed ${formatCurrency(balance)}` : `Owes ${formatCurrency(-balance)}`}
                </span>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
