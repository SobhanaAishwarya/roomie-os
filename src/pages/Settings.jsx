import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../hooks/useTheme'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Input from '../components/common/Input'
import Select from '../components/common/Select'
import Button from '../components/common/Button'
import Avatar from '../components/common/Avatar'
import { LogOutIcon, SunIcon, MoonIcon, SettingsIcon } from '../components/common/icons'
import { minLength } from '../utils/validators'

export default function Settings() {
  const { user, updateProfile, logout } = useAuth()
  const { settings, setSettings } = useTheme()
  const toast = useToast()

  const [name, setName] = useState(user.name)
  const [nameError, setNameError] = useState('')

  const saveProfile = (e) => {
    e.preventDefault()
    if (!minLength(name, 2)) return setNameError('Enter your name.')
    updateProfile({ name: name.trim() })
    setNameError('')
    toast.success('Profile updated')
  }

  return (
    <div className="page-stack">
      <PageHeader title="Settings" subtitle="Your profile and app preferences." />

      <Card>
        <h2 className="section-heading">Profile</h2>
        <div className="profile-summary">
          <Avatar name={user.name} size={48} />
          <div>
            <strong>{user.name}</strong>
            <div className="text-muted">{user.email}</div>
          </div>
        </div>
        <form onSubmit={saveProfile} className="form-row" style={{ marginTop: 12 }}>
          <Input label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={nameError} />
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="section-heading">
          <span className="section-icon"><SettingsIcon /></span>
          Preferences
        </h2>
        <div className="form-row">
          <Select
            label="Theme"
            value={settings.theme}
            onChange={(e) => setSettings((s) => ({ ...s, theme: e.target.value }))}
          >
            <option value="system">Match system</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </Select>
          <Select
            label="Currency"
            value={settings.currency}
            onChange={(e) => setSettings((s) => ({ ...s, currency: e.target.value }))}
          >
            <option value="INR">₹ Indian Rupee (INR)</option>
            <option value="USD">$ US Dollar (USD)</option>
          </Select>
        </div>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={settings.notificationsEnabled}
            onChange={(e) => setSettings((s) => ({ ...s, notificationsEnabled: e.target.checked }))}
          />
          Notify me about bills, chores, and household activity
        </label>
        <p className="text-muted" style={{ marginTop: 10 }}>
          Quick toggle: {settings.theme === 'dark' ? <MoonIcon width={14} height={14} /> : <SunIcon width={14} height={14} />}
        </p>
      </Card>

      <Card>
        <h2 className="section-heading">Account</h2>
        <p className="text-muted">Manage household name, budget, members, and data export from the Household page.</p>
        <Button variant="danger" icon={<LogOutIcon width={16} height={16} />} onClick={logout}>
          Log out
        </Button>
      </Card>
    </div>
  )
}
