import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useHousehold } from '../context/HouseholdContext'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Badge from '../components/common/Badge'
import Avatar from '../components/common/Avatar'
import Select from '../components/common/Select'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { canManageHousehold, canManageOps } from '../utils/permissions'
import { LinkIcon, PlusCircleIcon, TrashIcon, DownloadIcon, UserPlusIcon } from '../components/common/icons'

const ROLE_TONE = { owner: 'accent', admin: 'info', member: 'neutral' }

export default function Household() {
  const { household, members, role, updateHousehold, updateMemberRole, removeMember, regenerateInviteCode, addRule, removeRule, addMemberDirectly, exportData, deleteHousehold } = useHousehold()
  const toast = useToast()
  const navigate = useNavigate()

  const [ruleText, setRuleText] = useState('')
  const [roommate, setRoommate] = useState({ name: '', email: '' })
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(null)

  const isOwner = canManageHousehold(role)
  const canEditRules = canManageOps(role)

  const copyInviteCode = () => {
    navigator.clipboard?.writeText(household.inviteCode)
    toast.success('Invite code copied to clipboard')
  }

  const handleExport = () => {
    const data = exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${household.name.replace(/\s+/g, '-').toLowerCase()}-export.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Household data exported')
  }

  const handleAddRule = (e) => {
    e.preventDefault()
    if (!ruleText.trim()) return
    addRule(ruleText)
    setRuleText('')
    toast.success('Rule added')
  }

  const handleAddRoommate = (e) => {
    e.preventDefault()
    if (!roommate.name.trim()) return
    addMemberDirectly(roommate)
    setRoommate({ name: '', email: '' })
    toast.success(`${roommate.name} added to the household`)
  }

  return (
    <div className="page-stack">
      <PageHeader title="Household" subtitle={household.name} />

      <Card>
        <h2 className="section-heading">Overview</h2>
        <div className="form-row">
          <Input label="Household name" value={household.name} disabled={!isOwner} onChange={(e) => isOwner && updateHousehold({ name: e.target.value })} />
          <Input label="City" value={household.city} disabled={!isOwner} onChange={(e) => isOwner && updateHousehold({ city: e.target.value })} />
        </div>
        <Input
          label="Monthly budget (₹)"
          type="number"
          value={household.monthlyBudget}
          disabled={!isOwner}
          onChange={(e) => isOwner && updateHousehold({ monthlyBudget: Number(e.target.value) || 0 })}
        />
        <div className="invite-row">
          <div>
            <span className="field-label">Invite code</span>
            <div className="invite-code-display">
              <LinkIcon width={16} height={16} />
              <strong>{household.inviteCode}</strong>
            </div>
          </div>
          <div className="invite-row-actions">
            <Button variant="secondary" size="sm" onClick={copyInviteCode}>Copy</Button>
            {isOwner && <Button variant="ghost" size="sm" onClick={regenerateInviteCode}>Regenerate</Button>}
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="section-heading">Members ({members.length})</h2>
        <ul className="member-list">
          {members.map((m) => (
            <li key={m.userId} className="member-row">
              <Avatar name={m.name} />
              <div className="member-row-info">
                <strong>{m.name}</strong>
                {m.email && <span className="text-muted">{m.email}</span>}
                {m.isPending && <span className="text-muted"> (pending signup)</span>}
              </div>
              {isOwner && m.userId !== household.ownerId ? (
                <Select value={m.role} onChange={(e) => updateMemberRole(m.userId, e.target.value)}>
                  <option value="admin">Admin</option>
                  <option value="member">Member</option>
                </Select>
              ) : (
                <Badge tone={ROLE_TONE[m.role]}>{m.role}</Badge>
              )}
              {isOwner && m.userId !== household.ownerId && (
                <button type="button" className="icon-button" onClick={() => setConfirmRemove(m)} aria-label="Remove member">
                  <TrashIcon width={16} height={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
        <form className="inline-form" onSubmit={handleAddRoommate} style={{ marginTop: 14 }}>
          <Input placeholder="Roommate's name" value={roommate.name} onChange={(e) => setRoommate({ ...roommate, name: e.target.value })} />
          <Input placeholder="Email (optional)" value={roommate.email} onChange={(e) => setRoommate({ ...roommate, email: e.target.value })} />
          <Button type="submit" variant="secondary" icon={<UserPlusIcon width={16} height={16} />}>
            Add
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="section-heading">House rules</h2>
        <ul className="rule-list">
          {household.rules.map((r) => (
            <li key={r.id}>
              <span>{r.text}</span>
              {canEditRules && (
                <button type="button" className="icon-button" onClick={() => removeRule(r.id)} aria-label="Remove rule">
                  <TrashIcon width={14} height={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
        {canEditRules && (
          <form className="inline-form" onSubmit={handleAddRule}>
            <Input placeholder="Add a house rule…" value={ruleText} onChange={(e) => setRuleText(e.target.value)} />
            <Button type="submit" variant="secondary" icon={<PlusCircleIcon width={16} height={16} />}>
              Add rule
            </Button>
          </form>
        )}
      </Card>

      <Card className="danger-zone">
        <h2 className="section-heading">Danger zone</h2>
        <div className="danger-row">
          <div>
            <strong>Export household data</strong>
            <p className="text-muted">Download everything as JSON.</p>
          </div>
          <Button variant="secondary" icon={<DownloadIcon width={16} height={16} />} onClick={handleExport}>
            Export
          </Button>
        </div>
        {isOwner && (
          <div className="danger-row">
            <div>
              <strong>Delete household</strong>
              <p className="text-muted">Permanently deletes all expenses, bills, chores, and history for everyone.</p>
            </div>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              Delete household
            </Button>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this household?"
        message="This permanently deletes all expenses, bills, chores, groceries, inventory, maintenance history, and activity for every member. This cannot be undone."
        confirmLabel="Delete forever"
        onConfirm={() => {
          deleteHousehold()
          navigate('/onboarding')
        }}
      />
      <ConfirmDialog
        open={!!confirmRemove}
        onClose={() => setConfirmRemove(null)}
        title="Remove this member?"
        message={`${confirmRemove?.name} will lose access to this household.`}
        confirmLabel="Remove"
        onConfirm={() => removeMember(confirmRemove.userId)}
      />
    </div>
  )
}
