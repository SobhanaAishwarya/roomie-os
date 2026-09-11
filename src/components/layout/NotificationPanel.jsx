import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../../hooks/useNotifications'
import { formatRelativeTime } from '../../utils/formatters'
import { AlertTriangleIcon, BellIcon, CheckIcon } from '../common/icons'
import EmptyState from '../common/EmptyState'

const RELATED_ROUTE = {
  expense: '/expenses',
  settlement: '/settlements',
  bill: '/bills',
  chore: '/chores',
  grocery: '/groceries',
  inventory: '/inventory',
  maintenance: '/maintenance',
  household: '/household',
}

export default function NotificationPanel() {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
  const navigate = useNavigate()

  return (
    <div className="notification-panel">
      <div className="notification-panel-header">
        <h4>Notifications</h4>
        {unreadCount > 0 && (
          <button type="button" className="link-button" onClick={markAllRead}>
            Mark all read
          </button>
        )}
      </div>
      {notifications.length === 0 ? (
        <EmptyState icon={<BellIcon />} title="You're all caught up" description="No notifications right now." />
      ) : (
        <ul className="notification-list">
          {notifications.slice(0, 12).map((n) => (
            <li
              key={n.id}
              className={`notification-item ${!n.computed && !n.read ? 'notification-unread' : ''}`}
              onClick={() => {
                if (!n.computed) markRead(n.id)
                if (RELATED_ROUTE[n.relatedType]) navigate(RELATED_ROUTE[n.relatedType])
              }}
            >
              <span className={`notification-icon ${n.computed ? 'notification-icon-warning' : ''}`}>
                {n.computed ? <AlertTriangleIcon width={14} height={14} /> : <CheckIcon width={14} height={14} />}
              </span>
              <div>
                <p>{n.message}</p>
                <span className="notification-time">{formatRelativeTime(n.createdAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
