import { useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useMaintenance } from '../hooks/useMaintenance'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Badge from '../components/common/Badge'
import Select from '../components/common/Select'
import EmptyState from '../components/common/EmptyState'
import MaintenanceFormModal from '../components/maintenance/MaintenanceFormModal'
import { WrenchIcon, PlusCircleIcon } from '../components/common/icons'
import { formatDate } from '../utils/formatters'

const PRIORITY_TONE = { high: 'negative', medium: 'warning', low: 'neutral' }
const STATUS_TONE = { reported: 'neutral', assigned: 'info', 'in-progress': 'warning', resolved: 'positive' }
const STATUS_LABEL = { reported: 'Reported', assigned: 'Assigned', 'in-progress': 'In progress', resolved: 'Resolved' }

export default function Maintenance() {
  const { members } = useHousehold()
  const { issues, reportIssue, assignIssue, updateStatus } = useMaintenance()
  const toast = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Unassigned'

  const open = issues.filter((i) => i.status !== 'resolved')
  const resolved = issues.filter((i) => i.status === 'resolved')

  const nextStatus = { reported: 'assigned', assigned: 'in-progress', 'in-progress': 'resolved' }

  return (
    <div className="page-stack">
      <PageHeader
        title="Maintenance"
        subtitle="From reported to resolved."
        action={<Button icon={<PlusCircleIcon width={16} height={16} />} onClick={() => setFormOpen(true)}>Report issue</Button>}
      />

      <Card>
        <h2 className="section-heading">Open issues ({open.length})</h2>
        {open.length === 0 ? (
          <EmptyState icon={<WrenchIcon />} title="Nothing to fix" description="No open maintenance issues." />
        ) : (
          <ul className="maintenance-list">
            {open.map((issue) => (
              <li key={issue.id} className="maintenance-item">
                <div className="maintenance-item-main">
                  <div className="chore-title-row">
                    <strong>{issue.title}</strong>
                    <Badge tone={PRIORITY_TONE[issue.priority]}>{issue.priority}</Badge>
                    <Badge tone={STATUS_TONE[issue.status]}>{STATUS_LABEL[issue.status]}</Badge>
                  </div>
                  {issue.description && <p className="text-muted">{issue.description}</p>}
                  <span className="text-muted">
                    {issue.location ? `${issue.location} · ` : ''}reported by {nameOf(issue.reportedBy)} · {formatDate(issue.createdAt)}
                  </span>
                </div>
                <div className="maintenance-item-actions">
                  {issue.status === 'reported' ? (
                    <Select defaultValue="" onChange={(e) => e.target.value && assignIssue(issue, e.target.value)}>
                      <option value="" disabled>Assign to…</option>
                      {members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
                    </Select>
                  ) : (
                    <span className="text-muted">assigned to {nameOf(issue.assignedTo)}</span>
                  )}
                  {nextStatus[issue.status] && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => { updateStatus(issue, nextStatus[issue.status]); toast.success(`Moved to ${STATUS_LABEL[nextStatus[issue.status]]}`) }}
                    >
                      Mark {STATUS_LABEL[nextStatus[issue.status]]}
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {resolved.length > 0 && (
        <Card>
          <h2 className="section-heading">Resolved ({resolved.length})</h2>
          <ul className="maintenance-list">
            {resolved.map((issue) => (
              <li key={issue.id} className="maintenance-item maintenance-item-resolved">
                <div className="maintenance-item-main">
                  <strong>{issue.title}</strong>
                  <span className="text-muted"> · resolved {formatDate(issue.resolvedAt)}</span>
                </div>
                <Badge tone="positive">Resolved</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <MaintenanceFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={(payload) => { reportIssue(payload); toast.success('Issue reported') }}
      />
    </div>
  )
}
