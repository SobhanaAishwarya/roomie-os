export default function Textarea({ label, error, hint, className = '', id, ...rest }) {
  const areaId = id || rest.name
  return (
    <label className={`field ${className}`} htmlFor={areaId}>
      {label && <span className="field-label">{label}</span>}
      <textarea id={areaId} className={error ? 'field-invalid' : ''} rows={rest.rows || 3} {...rest} />
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}
