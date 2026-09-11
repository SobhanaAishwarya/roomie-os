import { Link } from 'react-router-dom'

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-shell">
      <Link to="/" className="brand auth-brand">
        <span className="brand-mark">R</span> RoomieOS
      </Link>
      <div className="auth-card">
        <h1>{title}</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
      </div>
      {footer && <div className="auth-footer">{footer}</div>}
      <p className="auth-demo-note">Demo authentication for portfolio purposes only - not production-secure.</p>
    </div>
  )
}
