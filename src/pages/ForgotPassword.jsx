import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/auth/AuthLayout'
import Input from '../components/common/Input'
import PasswordInput from '../components/common/PasswordInput'
import Button from '../components/common/Button'
import { useAuth } from '../context/AuthContext'
import { isValidEmail, passwordStrength } from '../utils/validators'

export default function ForgotPassword() {
  const { requestPasswordReset, resetPassword } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [requested, setRequested] = useState(false)
  const [showDemoReset, setShowDemoReset] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [resetError, setResetError] = useState('')
  const [resetDone, setResetDone] = useState(false)

  const handleRequest = (e) => {
    e.preventDefault()
    if (!isValidEmail(email)) {
      setEmailError('Enter a valid email address.')
      return
    }
    setEmailError('')
    requestPasswordReset(email)
    setRequested(true)
  }

  const handleReset = (e) => {
    e.preventDefault()
    if (passwordStrength(newPassword).score < 2) {
      setResetError('Use at least 8 characters, with a number or symbol.')
      return
    }
    const result = resetPassword({ email, newPassword })
    if (!result.ok) {
      setResetError(result.error)
      return
    }
    setResetDone(true)
  }

  if (resetDone) {
    return (
      <AuthLayout title="Password updated">
        <p>Your password has been reset. You can sign in with your new password now.</p>
        <Button fullWidth onClick={() => navigate('/login')}>
          Go to sign in
        </Button>
      </AuthLayout>
    )
  }

  if (requested) {
    return (
      <AuthLayout title="Check your email" subtitle={`If an account exists for ${email}, a reset link has been sent.`}>
        <p className="empty-hint">
          There's no email backend in this demo, so a real link can't be sent. You can simulate completing the flow
          below instead.
        </p>
        {!showDemoReset ? (
          <Button variant="secondary" fullWidth onClick={() => setShowDemoReset(true)}>
            Continue with demo reset
          </Button>
        ) : (
          <form onSubmit={handleReset} noValidate>
            <PasswordInput
              label="New password"
              name="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              error={resetError}
              showStrength
            />
            <Button type="submit" fullWidth>
              Set new password
            </Button>
          </form>
        )}
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a reset link."
      footer={
        <p>
          Remembered it? <Link to="/login">Sign in</Link>
        </p>
      }
    >
      <form onSubmit={handleRequest} noValidate>
        <Input
          label="Email"
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
        />
        <Button type="submit" fullWidth>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}
