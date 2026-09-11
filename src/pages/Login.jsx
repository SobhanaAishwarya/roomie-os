import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import Input from '../components/common/Input'
import PasswordInput from '../components/common/PasswordInput'
import Button from '../components/common/Button'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, isRequired } from '../utils/validators'
import { seedDemoData } from '../data/demoData'

export default function Login() {
  const { login, refreshUser } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const validate = () => {
    const next = {}
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.'
    if (!isRequired(password)) next.password = 'Enter your password.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')
    if (!validate()) return
    setSubmitting(true)
    const result = login({ email, password })
    setSubmitting(false)
    if (!result.ok) {
      setFormError(result.error)
      return
    }
    navigate(location.state?.from || '/dashboard')
  }

  const tryDemo = () => {
    seedDemoData()
    refreshUser()
    navigate('/dashboard')
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to your household."
      footer={
        <p>
          New to RoomieOS? <Link to="/signup">Create an account</Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="auth-links-row">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        {formError && <p className="field-error">{formError}</p>}
        <Button type="submit" fullWidth disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <div className="auth-divider">
        <span>or</span>
      </div>
      <Button variant="secondary" fullWidth onClick={tryDemo}>
        Try demo household
      </Button>
    </AuthLayout>
  )
}
