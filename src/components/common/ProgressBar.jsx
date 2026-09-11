export default function ProgressBar({ value, max = 100, tone }) {
  const pct = Math.min(100, Math.max(0, (value / (max || 1)) * 100))
  const computedTone = tone || (pct >= 100 ? 'negative' : pct >= 90 ? 'negative' : pct >= 70 ? 'warning' : 'positive')
  return (
    <div className="progress-track">
      <div className={`progress-fill progress-${computedTone}`} style={{ width: `${pct}%` }} />
    </div>
  )
}
