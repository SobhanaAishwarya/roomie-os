const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}
const s = (path) => (props) => (
  <svg {...base} {...props}>
    {path}
  </svg>
)

export const HomeIcon = s(<path d="m3 11 9-8 9 8M5 10v10h14V10" />)
export const LayoutIcon = s(
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M9 3v18M3 9h6" />
  </>
)
export const UsersIcon = s(
  <>
    <path d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
    <circle cx="10" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </>
)
export const UserIcon = s(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
  </>
)
export const UserPlusIcon = s(
  <>
    <circle cx="9" cy="8" r="4" />
    <path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1" />
    <path d="M19 8v6M22 11h-6" />
  </>
)
export const WalletIcon = s(
  <>
    <path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v3" />
    <path d="M3 7v10a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1h-5a2 2 0 0 0 0 4h6" />
  </>
)
export const ReceiptIcon = s(
  <>
    <path d="M6 2h12a1 1 0 0 1 1 1v18l-3-2-2 2-2-2-2 2-2-2-3 2V3a1 1 0 0 1 1-1Z" />
    <path d="M9 8h6M9 12h6M9 16h3" />
  </>
)
export const ScaleIcon = s(
  <>
    <path d="M12 3v18M7 21h10" />
    <path d="M5 7h14" />
    <path d="M5 7 2 13a3 3 0 0 0 6 0L5 7Z" />
    <path d="M19 7l-3 6a3 3 0 0 0 6 0l-3-6Z" />
  </>
)
export const HandshakeIcon = s(
  <>
    <path d="m11 17 2 2a1 1 0 1 0 3-3" />
    <path d="m14 14 3 3a1 1 0 1 0 3-3l-3.5-3.5" />
    <path d="m10 14-1.5-1.5a1 1 0 0 0-3 3" />
    <path d="M9 9 5.5 12.5a1 1 0 1 0 3 3" />
    <path d="M9 9h4l3 3" />
    <path d="M5.5 12.5 2 9l4.5-4.5H9" />
  </>
)
export const CalendarIcon = s(
  <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </>
)
export const BellIcon = s(
  <>
    <path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z" />
    <path d="M10 21a2 2 0 0 0 4 0" />
  </>
)
export const ListChecksIcon = s(
  <>
    <path d="m3 6 1.5 1.5L7 5" />
    <path d="m3 12 1.5 1.5L7 11" />
    <path d="m3 18 1.5 1.5L7 17" />
    <path d="M11 6h10M11 12h10M11 18h10" />
  </>
)
export const CartIcon = s(
  <>
    <circle cx="9" cy="21" r="1" />
    <circle cx="19" cy="21" r="1" />
    <path d="M2.5 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L21 8H6" />
  </>
)
export const BoxIcon = s(
  <>
    <path d="M21 8 12 3 3 8l9 5 9-5Z" />
    <path d="M3 8v9l9 5 9-5V8" />
    <path d="M12 13v9" />
  </>
)
export const WrenchIcon = s(
  <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.8 2.8-2-2Z" />
)
export const BarChartIcon = s(
  <>
    <path d="M3 3v18h18" />
    <rect x="7" y="12" width="3" height="6" />
    <rect x="12" y="8" width="3" height="10" />
    <rect x="17" y="5" width="3" height="13" />
  </>
)
export const SettingsIcon = s(
  <>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </>
)
export const SearchIcon = s(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="m21 21-4.3-4.3" />
  </>
)
export const SunIcon = s(
  <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </>
)
export const MoonIcon = s(<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />)
export const ChevronDownIcon = s(<path d="m6 9 6 6 6-6" />)
export const ChevronRightIcon = s(<path d="m9 6 6 6-6 6" />)
export const ChevronLeftIcon = s(<path d="m15 6-6 6 6 6" />)
export const PlusIcon = s(<path d="M12 5v14M5 12h14" />)
export const PlusCircleIcon = s(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 8v8M8 12h8" />
  </>
)
export const TrashIcon = s(
  <>
    <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6" />
    <path d="M10 11v6M14 11v6" />
  </>
)
export const EditIcon = s(
  <path d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4Z" />
)
export const CheckIcon = s(<path d="M20 6 9 17l-5-5" />)
export const CheckCircleIcon = s(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </>
)
export const AlertTriangleIcon = s(
  <>
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <path d="M12 9v4M12 17h.01" />
  </>
)
export const InfoIcon = s(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </>
)
export const LogOutIcon = s(
  <>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5M21 12H9" />
  </>
)
export const EyeIcon = s(
  <>
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z" />
    <circle cx="12" cy="12" r="3" />
  </>
)
export const EyeOffIcon = s(
  <>
    <path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a20.3 20.3 0 0 1 4.2-5.1M9.5 5.2A10 10 0 0 1 12 5c7 0 11 7 11 7a20.4 20.4 0 0 1-2.2 3.1" />
    <path d="m1 1 22 22" />
    <path d="M14.1 14.1a3 3 0 1 1-4.2-4.2" />
  </>
)
export const XIcon = s(<path d="M18 6 6 18M6 6l12 12" />)
export const MenuIcon = s(<path d="M4 6h16M4 12h16M4 18h16" />)
export const MoreHorizontalIcon = s(
  <>
    <circle cx="5" cy="12" r="1.2" />
    <circle cx="12" cy="12" r="1.2" />
    <circle cx="19" cy="12" r="1.2" />
  </>
)
export const FilterIcon = s(<path d="M4 5h16l-6.5 8v6l-3-2v-4L4 5Z" />)
export const ArrowRightIcon = s(<path d="M5 12h14M13 6l6 6-6 6" />)
export const DownloadIcon = s(
  <>
    <path d="M12 3v12M7 10l5 5 5-5" />
    <path d="M5 21h14" />
  </>
)
export const ShieldIcon = s(<path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5l-8-3Z" />)
export const ClockIcon = s(
  <>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </>
)
export const MapPinIcon = s(
  <>
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </>
)
export const SparkIcon = s(
  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
)
export const MailIcon = s(
  <>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m2 6 10 7 10-7" />
  </>
)
export const LockIcon = s(
  <>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </>
)
export const LinkIcon = s(
  <>
    <path d="M9 17H7a5 5 0 0 1 0-10h2" />
    <path d="M15 7h2a5 5 0 1 1 0 10h-2" />
    <path d="M8 12h8" />
  </>
)
export const ActivityIcon = s(<path d="M22 12h-4l-3 9L9 3l-3 9H2" />)
export const RepeatIcon = s(
  <>
    <path d="m17 2 4 4-4 4" />
    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
    <path d="m7 22-4-4 4-4" />
    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </>
)
export const TargetIcon = s(
  <>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </>
)
export const DropletIcon = s(<path d="M12 2s7 8 7 13a7 7 0 1 1-14 0c0-5 7-13 7-13Z" />)
