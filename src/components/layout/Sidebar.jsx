import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './navConfig'

export default function Sidebar({ householdName }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-mark">R</span>
        <div>
          <div className="brand-name">RoomieOS</div>
          {householdName && <div className="sidebar-household">{householdName}</div>}
        </div>
      </div>
      <nav className="sidebar-nav">
        {NAV_ITEMS.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}>
            <Icon width={18} height={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
