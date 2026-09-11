import { NavLink } from 'react-router-dom'
import { NAV_ITEMS, MOBILE_PRIMARY } from './navConfig'
import { MoreHorizontalIcon } from '../common/icons'
import DropdownMenu from '../common/DropdownMenu'

export default function MobileBottomNav() {
  const primary = MOBILE_PRIMARY.map((to) => NAV_ITEMS.find((i) => i.to === to))
  const rest = NAV_ITEMS.filter((i) => !MOBILE_PRIMARY.includes(i.to))

  return (
    <nav className="mobile-bottom-nav">
      {primary.map(({ to, label, Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`}>
          <Icon width={20} height={20} />
          <span>{label}</span>
        </NavLink>
      ))}
      <DropdownMenu
        align="right"
        trigger={
          <span className="mobile-nav-link">
            <MoreHorizontalIcon width={20} height={20} />
            <span>More</span>
          </span>
        }
      >
        {rest.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} className="dropdown-item">
            <Icon width={16} height={16} /> {label}
          </NavLink>
        ))}
      </DropdownMenu>
    </nav>
  )
}
