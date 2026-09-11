import { Link, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import {
  SparkIcon,
  WalletIcon,
  ReceiptIcon,
  ListChecksIcon,
  CartIcon,
  WrenchIcon,
  CalendarIcon,
  BarChartIcon,
  HandshakeIcon,
} from '../components/common/icons'
import { useAuth } from '../context/AuthContext'
import { seedDemoData } from '../data/demoData'

const FEATURES = [
  { Icon: WalletIcon, title: 'Expenses & settlements', desc: 'Equal, exact, percentage, or share splits - with a debt-simplifying settlement engine.' },
  { Icon: ReceiptIcon, title: 'Recurring bills', desc: 'Rent, internet, electricity - auto-tracked with due-date reminders.' },
  { Icon: ListChecksIcon, title: 'Chore rotation', desc: 'Kitchen, bathroom, garbage - rotated fairly across the household, automatically.' },
  { Icon: CartIcon, title: 'Groceries & inventory', desc: 'A shared shopping list plus stock levels for the essentials.' },
  { Icon: WrenchIcon, title: 'Maintenance tracking', desc: 'Report issues and track them from reported to resolved.' },
  { Icon: CalendarIcon, title: 'Shared calendar', desc: 'Every bill, chore, and issue in one color-coded month view.' },
  { Icon: BarChartIcon, title: 'Analytics & budget', desc: 'Category breakdowns, spending trends, and budget tracking.' },
  { Icon: HandshakeIcon, title: 'Household roles', desc: 'Owner, admin, and member permissions that actually gate the UI.' },
]

export default function Welcome() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()

  const tryDemo = () => {
    seedDemoData()
    refreshUser()
    navigate('/dashboard')
  }

  return (
    <div className="page">
      <header className="landing-nav">
        <Link to="/" className="brand">
          <span className="brand-mark">R</span> RoomieOS
        </Link>
        <nav className="landing-nav-links">
          <Link to="/login">Sign in</Link>
          <Button variant="primary" size="sm" onClick={() => navigate('/signup')}>
            Create account
          </Button>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <span className="badge-pill">
            <SparkIcon width={13} height={13} />
            THE ROOMMATE OPERATING SYSTEM
          </span>
          <h1 className="hero-title">
            Everything your shared home needs,
            <br />
            <span className="accent-text">in one place.</span>
          </h1>
          <p className="hero-subtitle">
            Expenses, bills, chores, groceries, inventory, and maintenance - RoomieOS
            replaces the group chat full of "who owes who" with one shared source of truth.
          </p>
          <div className="hero-actions">
            <Button variant="primary" onClick={tryDemo}>
              Try demo household
            </Button>
            <Button variant="secondary" onClick={() => navigate('/signup')}>
              Create your household
            </Button>
          </div>
          <p className="hero-note">No sign-up required for the demo. Runs entirely in your browser.</p>
        </div>
      </section>

      <section className="features">
        <div className="features-inner">
          <span className="eyebrow">Everything, connected</span>
          <h2 className="features-title">One system, not six separate apps</h2>
          <div className="features-grid">
            {FEATURES.map(({ Icon, title, desc }) => (
              <div key={title} className="feature-card">
                <div className="feature-icon">
                  <Icon />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <p>RoomieOS - a frontend-only demo. Authentication and data are simulated with localStorage, no backend.</p>
      </footer>
    </div>
  )
}
