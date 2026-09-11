import { useCountUp } from '../../hooks/useCountUp'

export default function StatCard({ icon, label, value, format = (v) => Math.round(v).toLocaleString('en-IN'), tone, sublabel }) {
  const animated = useCountUp(typeof value === 'number' ? value : 0)
  return (
    <div className={`stat-card ${tone ? `stat-card-${tone}` : ''}`}>
      {icon && <div className="stat-card-icon">{icon}</div>}
      <div className="stat-card-value">{typeof value === 'number' ? format(animated) : value}</div>
      <div className="stat-card-label">{label}</div>
      {sublabel && <div className="stat-card-sublabel">{sublabel}</div>}
    </div>
  )
}
