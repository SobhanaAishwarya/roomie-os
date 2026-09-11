import { useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useChores } from '../hooks/useChores'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Badge from '../components/common/Badge'
import Avatar from '../components/common/Avatar'
import Select from '../components/common/Select'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import ChoreFormModal from '../components/chores/ChoreFormModal'
import { PlusCircleIcon, ListChecksIcon, CheckIcon, TrashIcon, RepeatIcon } from '../components/common/icons'
import { formatDate } from '../utils/formatters'

const PRIORITY_TONE = { high: 'negative', medium: 'warning', low: 'neutral' }

export default function Chores() {
  const { members } = useHousehold()
  const { chores, getAssignee, getStatus, addChore, completeChore, reassignChore, deleteChore } = useChores()
  const toast = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Unassigned'

  const pending = chores.filter((c) => getStatus(c) !== 'done')
  const done = chores.filter((c) => getStatus(c) === 'done')

  return (
    <div className="page-stack">
      <PageHeader
        title="Chores"
        subtitle="Rotated fairly across the household."
        action={<Button icon={<PlusCircleIcon width={16} height={16} />} onClick={() => setFormOpen(true)}>Add chore</Button>}
      />

      <Card>
        <h2 className="section-heading">Pending ({pending.length})</h2>
        {pending.length === 0 ? (
          <EmptyState icon={<ListChecksIcon />} title="All caught up" description="No pending chores right now." />
        ) : (
          <ul className="chore-list">
            {pending.map((chore) => {
              const assignee = getAssignee(chore)
              return (
                <li key={chore.id} className="chore-item">
                  <div className="chore-item-main">
                    <div className="chore-title-row">
                      <strong>{chore.title}</strong>
                      {chore.recurring?.enabled && <RepeatIcon width={14} height={14} className="text-muted" />}
                      <Badge tone={PRIORITY_TONE[chore.priority]}>{chore.priority}</Badge>
                    </div>
                    {chore.description && <p className="text-muted">{chore.description}</p>}
                    <span className="text-muted">
                      {chore.dueDate ? `Due ${formatDate(chore.dueDate)} · ` : ''}
                      {chore.recurring?.enabled ? 'Rotates weekly' : 'One-off'}
                    </span>
                  </div>
                  <div className="chore-item-actions">
                    <div className="chore-assignee">
                      <Avatar name={nameOf(assignee)} size={24} />
                      {chore.recurring?.enabled ? (
                        <Select value={assignee || ''} onChange={(e) => reassignChore(chore, e.target.value)}>
                          {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
                        </Select>
                      ) : (
                        <span>{nameOf(assignee)}</span>
                      )}
                    </div>
                    <Button size="sm" variant="secondary" icon={<CheckIcon width={14} height={14} />} onClick={() => { completeChore(chore); toast.success('Chore completed') }}>
                      Complete
                    </Button>
                    <button type="button" className="icon-button" onClick={() => setConfirmDeleteId(chore.id)} aria-label="Delete chore">
                      <TrashIcon width={16} height={16} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      {done.length > 0 && (
        <Card>
          <h2 className="section-heading">Completed this cycle ({done.length})</h2>
          <ul className="chore-list">
            {done.map((chore) => (
              <li key={chore.id} className="chore-item chore-item-done">
                <div className="chore-item-main">
                  <strong>{chore.title}</strong>
                  <span className="text-muted"> · {nameOf(getAssignee(chore))}</span>
                </div>
                <Badge tone="positive">Done</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <ChoreFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        members={members}
        onSubmit={(payload) => { addChore(payload); toast.success('Chore added') }}
      />
      <ConfirmDialog
        open={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        title="Delete this chore?"
        message="This removes it and its history for everyone."
        onConfirm={() => { deleteChore(confirmDeleteId); toast.success('Chore deleted') }}
      />
    </div>
  )
}
