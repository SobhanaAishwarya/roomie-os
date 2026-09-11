import { useState } from 'react'
import { EyeIcon, EyeOffIcon } from './icons'
import { passwordStrength } from '../../utils/validators'

export default function PasswordInput({ label, error, showStrength, value, className = '', id, ...rest }) {
  const [visible, setVisible] = useState(false)
  const inputId = id || rest.name
  const strength = showStrength ? passwordStrength(value) : null

  return (
    <label className={`field ${className}`} htmlFor={inputId}>
      {label && <span className="field-label">{label}</span>}
      <div className="password-input-wrap">
        <input
          id={inputId}
          type={visible ? 'text' : 'password'}
          value={value}
          className={error ? 'field-invalid' : ''}
          {...rest}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOffIcon width={16} height={16} /> : <EyeIcon width={16} height={16} />}
        </button>
      </div>
      {showStrength && value && (
        <div className="password-strength">
          <div className="password-strength-bars">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={i < strength.score ? `strength-bar strength-${strength.score}` : 'strength-bar'} />
            ))}
          </div>
          <span className="field-hint">{strength.label}</span>
        </div>
      )}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}
