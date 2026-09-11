export default function Select({ label, error, hint, className = '', id, children, ...rest }) {
  const selectId = id || rest.name
  return (
    <label className={`field ${className}`} htmlFor={selectId}>
      {label && <span className="field-label">{label}</span>}
      <select id={selectId} className={error ? 'field-invalid' : ''} {...rest}>
        {children}
      </select>
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}
