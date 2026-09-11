// tone maps to a semantic color token: neutral | positive | negative | warning | info | accent
export default function Badge({ tone = 'neutral', children, className = '' }) {
  return <span className={`badge badge-${tone} ${className}`}>{children}</span>
}
