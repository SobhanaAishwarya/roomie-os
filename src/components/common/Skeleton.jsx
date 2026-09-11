export default function Skeleton({ width = '100%', height = 16, radius = 8, className = '' }) {
  return (
    <span
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius: radius }}
    />
  )
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card">
      <Skeleton width="40%" height={20} />
      <div style={{ height: 12 }} />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} style={{ marginBottom: 8 }}>
          <Skeleton height={12} width={i === lines - 1 ? '60%' : '100%'} />
        </div>
      ))}
    </div>
  )
}
