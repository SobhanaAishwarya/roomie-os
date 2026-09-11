export default function Input({ label, error, hint, className = '', id, ...rest }) {
  const inputId = id || rest.name
  return (
    <label className={`field ${className}`} htmlFor={inputId}>
      {label && <span className="field-label">{label}</span>}
      <input id={inputId} className={error ? 'field-invalid' : ''} {...rest} />
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}
