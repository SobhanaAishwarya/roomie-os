import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../hooks/useNotifications'
import { useTheme } from '../../hooks/useTheme'
import DropdownMenu from '../common/DropdownMenu'
import Avatar from '../common/Avatar'
import NotificationPanel from './NotificationPanel'
import { SearchIcon, BellIcon, SunIcon, MoonIcon, LogOutIcon, SettingsIcon } from '../common/icons'

export default function Topbar({ onOpenSearch }) {
  const { user, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()

  return (
    <header className="topbar">
      <button type="button" className="topbar-search" onClick={onOpenSearch}>
        <SearchIcon width={16} height={16} />
        <span>Search…</span>
        <kbd>Ctrl K</kbd>
      </button>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-button"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <SunIcon width={18} height={18} /> : <MoonIcon width={18} height={18} />}
        </button>

        <DropdownMenu
          align="right"
          trigger={
            <span className="icon-button notification-trigger">
              <BellIcon width={18} height={18} />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </span>
          }
        >
          <NotificationPanel />
        </DropdownMenu>

        <DropdownMenu
          align="right"
          trigger={
            <span className="profile-trigger">
              <Avatar name={user?.name} size={30} />
            </span>
          }
        >
          <div className="profile-menu">
            <div className="profile-menu-header">
              <div className="profile-menu-name">{user?.name}</div>
              <div className="profile-menu-email">{user?.email}</div>
            </div>
            <button type="button" className="dropdown-item" onClick={() => navigate('/settings')}>
              <SettingsIcon width={16} height={16} /> Settings
            </button>
            <button type="button" className="dropdown-item dropdown-item-danger" onClick={logout}>
              <LogOutIcon width={16} height={16} /> Log out
            </button>
          </div>
        </DropdownMenu>
      </div>
    </header>
  )
}
