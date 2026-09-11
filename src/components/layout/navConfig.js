import {
  LayoutIcon,
  HomeIcon,
  WalletIcon,
  HandshakeIcon,
  ReceiptIcon,
  ListChecksIcon,
  CartIcon,
  BoxIcon,
  WrenchIcon,
  CalendarIcon,
  BarChartIcon,
  UsersIcon,
  SettingsIcon,
} from '../common/icons'

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutIcon },
  { to: '/household', label: 'Household', Icon: HomeIcon },
  { to: '/expenses', label: 'Expenses', Icon: WalletIcon },
  { to: '/settlements', label: 'Settlements', Icon: HandshakeIcon },
  { to: '/bills', label: 'Bills', Icon: ReceiptIcon },
  { to: '/chores', label: 'Chores', Icon: ListChecksIcon },
  { to: '/groceries', label: 'Groceries', Icon: CartIcon },
  { to: '/inventory', label: 'Inventory', Icon: BoxIcon },
  { to: '/maintenance', label: 'Maintenance', Icon: WrenchIcon },
  { to: '/calendar', label: 'Calendar', Icon: CalendarIcon },
  { to: '/analytics', label: 'Analytics', Icon: BarChartIcon },
  { to: '/members', label: 'Members', Icon: UsersIcon },
  { to: '/settings', label: 'Settings', Icon: SettingsIcon },
]

export const MOBILE_PRIMARY = ['/dashboard', '/expenses', '/chores', '/bills']
