import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Textarea from '../components/common/Textarea'
import Select from '../components/common/Select'
import { CheckIcon, HomeIcon, LinkIcon, UserPlusIcon } from '../components/common/icons'
import { useAuth } from '../context/AuthContext'
import * as householdService from '../services/householdService'
import { KEYS } from '../services/storageService'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { isPositiveNumber, minLength } from '../utils/validators'

const STEPS = ['choose', 'details', 'roommates', 'preferences']

export default function Onboarding() {
  const { user, setCurrentHousehold } = useAuth()
  const navigate = useNavigate()
  const [settings, setSettings] = useLocalStorage(KEYS.settings, {
    theme: 'system',
    currency: 'INR',
    notificationsEnabled: true,
  })

  const [step, setStep] = useState('choose')
  const [mode, setMode] = useState(null) // 'create' | 'join'
  const [household, setHousehold] = useState(null)
  const [error, setError] = useState('')

  const [form, setForm] = useState({ name: '', city: '', monthlyBudget: '', numRooms: '', description: '' })
  const [inviteCode, setInviteCode] = useState('')
  const [roommate, setRoommate] = useState({ name: '', email: '' })

  if (user?.currentHouseholdId) return <Navigate to="/dashboard" replace />

  const goto = (s) => {
    setError('')
    setStep(s)
  }

  const handleCreate = (e) => {
    e.preventDefault()
    if (!minLength(form.name, 2)) return setError('Give your household a name.')
    if (form.monthlyBudget && !isPositiveNumber(form.monthlyBudget)) return setError('Budget must be a positive number.')
    const created = householdService.createHousehold(form, user)
    setHousehold(created)
    goto('roommates')
  }

  const handleJoin = (e) => {
    e.preventDefault()
    const result = householdService.joinHousehold(inviteCode, user)
    if (!result.ok) return setError(result.error)
    setHousehold(result.household)
    goto('preferences') // joiners skip inviting more roommates
  }

  const handleAddRoommate = (e) => {
    e.preventDefault()
    if (!minLength(roommate.name, 2)) return setError('Enter a name for your roommate.')
    const result = householdService.addMemberDirectly({ householdId: household.id, name: roommate.name, email: roommate.email })
    if (result.ok) {
      setHousehold(result.household)
      setRoommate({ name: '', email: '' })
      setError('')
    }
  }

  const finish = () => {
    setCurrentHousehold(household.id)
    navigate('/dashboard')
  }

  return (
    <div className="onboarding-shell">
      <div className="brand onboarding-brand">
        <span className="brand-mark">R</span> RoomieOS
      </div>
      <Card className="onboarding-card">
        <div className="onboarding-steps">
          {STEPS.map((s, i) => (
            <span key={s} className={`onboarding-dot ${STEPS.indexOf(step) >= i ? 'onboarding-dot-active' : ''}`} />
          ))}
        </div>

        {step === 'choose' && (
          <>
            <h2>Let's set up your household</h2>
            <p className="auth-subtitle">Create a new household, or join one you've been invited to.</p>
            <div className="onboarding-choice-grid">
              <button type="button" className="onboarding-choice" onClick={() => { setMode('create'); goto('details') }}>
                <HomeIcon />
                <h3>Create a household</h3>
                <p>Start fresh and invite your roommates.</p>
              </button>
              <button type="button" className="onboarding-choice" onClick={() => { setMode('join'); goto('details') }}>
                <LinkIcon />
                <h3>Join a household</h3>
                <p>Use an invite code from a roommate.</p>
              </button>
            </div>
          </>
        )}

        {step === 'details' && mode === 'create' && (
          <form onSubmit={handleCreate} noValidate>
            <h2>Tell us about your place</h2>
            <Input label="Household name" placeholder="e.g. Sunshine PG, Whitefield" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <div className="form-row">
              <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              <Input label="Number of rooms" type="number" min="0" value={form.numRooms} onChange={(e) => setForm({ ...form, numRooms: e.target.value })} />
            </div>
            <Input
              label="Monthly budget (₹, optional)"
              type="number"
              min="0"
              value={form.monthlyBudget}
              onChange={(e) => setForm({ ...form, monthlyBudget: e.target.value })}
              hint="You can change this later in Settings."
            />
            <Textarea label="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            {error && <p className="field-error">{error}</p>}
            <div className="onboarding-actions">
              <Button type="button" variant="ghost" onClick={() => goto('choose')}>Back</Button>
              <Button type="submit">Continue</Button>
            </div>
          </form>
        )}

        {step === 'details' && mode === 'join' && (
          <form onSubmit={handleJoin} noValidate>
            <h2>Join with an invite code</h2>
            <Input
              label="Invite code"
              placeholder="e.g. SUNNY7"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            />
            {error && <p className="field-error">{error}</p>}
            <div className="onboarding-actions">
              <Button type="button" variant="ghost" onClick={() => goto('choose')}>Back</Button>
              <Button type="submit">Join household</Button>
            </div>
          </form>
        )}

        {step === 'roommates' && (
          <>
            <h2>Invite your roommates</h2>
            <p className="auth-subtitle">
              Share this code so they can join: <strong className="invite-code">{household?.inviteCode}</strong>
            </p>
            <form onSubmit={handleAddRoommate} noValidate>
              <div className="form-row">
                <Input label="Name" value={roommate.name} onChange={(e) => setRoommate({ ...roommate, name: e.target.value })} />
                <Input label="Email (optional)" value={roommate.email} onChange={(e) => setRoommate({ ...roommate, email: e.target.value })} />
              </div>
              {error && <p className="field-error">{error}</p>}
              <Button type="submit" variant="secondary" icon={<UserPlusIcon width={16} height={16} />}>
                Add roommate
              </Button>
            </form>
            {household?.members.length > 1 && (
              <ul className="onboarding-roommate-list">
                {household.members
                  .filter((m) => m.userId !== user.id)
                  .map((m) => (
                    <li key={m.userId}>
                      <CheckIcon width={14} height={14} /> {m.pendingName || m.userId}
                    </li>
                  ))}
              </ul>
            )}
            <div className="onboarding-actions">
              <Button variant="ghost" onClick={() => goto('preferences')}>Skip for now</Button>
              <Button onClick={() => goto('preferences')}>Continue</Button>
            </div>
          </>
        )}

        {step === 'preferences' && (
          <>
            <h2>A couple of preferences</h2>
            <Select
              label="Currency"
              value={settings.currency}
              onChange={(e) => setSettings((s) => ({ ...s, currency: e.target.value }))}
            >
              <option value="INR">₹ Indian Rupee (INR)</option>
              <option value="USD">$ US Dollar (USD)</option>
            </Select>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(e) => setSettings((s) => ({ ...s, notificationsEnabled: e.target.checked }))}
              />
              Notify me about bills, chores, and household activity
            </label>
            <div className="onboarding-actions">
              <Button variant="ghost" onClick={() => goto(mode === 'join' ? 'details' : 'roommates')}>Back</Button>
              <Button onClick={finish}>Go to dashboard</Button>
            </div>
          </>
        )}
      </Card>
    </div>
  )
}
