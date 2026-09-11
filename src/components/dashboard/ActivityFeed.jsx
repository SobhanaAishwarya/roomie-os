import Avatar from '../common/Avatar'
import EmptyState from '../common/EmptyState'
import { ActivityIcon } from '../common/icons'
import { formatRelativeTime } from '../../utils/formatters'

export default function ActivityFeed({ activities, nameOf }) {
  if (activities.length === 0) {
    return <EmptyState icon={<ActivityIcon />} title="No activity yet" description="Actions your household takes will show up here." />
  }

  return (
    <ul className="activity-feed">
      {activities.map((a) => (
        <li key={a.id} className="activity-item">
          <Avatar name={nameOf(a.actorId)} size={26} />
          <div>
            <p>
              <strong>{nameOf(a.actorId)}</strong> {a.action}
              {a.message ? `: "${a.message}"` : ''}
            </p>
            <span className="activity-time">{formatRelativeTime(a.createdAt)}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
