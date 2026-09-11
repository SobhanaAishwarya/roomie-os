import { useState } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useBills } from '../hooks/useBills'
import { useToast } from '../context/ToastContext'
import PageHeader from '../components/common/PageHeader'
import Card from '../components/common/Card'
import Button from '../components/common/Button'
import Badge from '../components/common/Badge'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import BillFormModal from '../components/bills/BillFormModal'
import MarkPaidModal from '../components/bills/MarkPaidModal'
import { PlusCircleIcon, ReceiptIcon, TrashIcon, CheckIcon } from '../components/common/icons'
import { formatCurrency, formatDate, daysUntil } from '../utils/formatters'

const STATUS_TONE = { overdue: 'negative', 'due-soon': 'warning', upcoming: 'neutral', paid: 'positive' }

export default function Bills() {
  const { members } = useHousehold()
  const { bills, getStatus, addBill, markPaid, deleteBill } = useBills()
  const toast = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [payingBill, setPayingBill] = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const nameOf = (id) => members.find((m) => m.userId === id)?.name || 'Unknown'

  return (
    <div className="page-stack">
      <PageHeader
        title="Bills"
        subtitle="Recurring rent, utilities, and subscriptions."
        action={<Button icon={<PlusCircleIcon width={16} height={16} />} onClick={() => setFormOpen(true)}>Add bill</Button>}
      />

      <Card>
        {bills.length === 0 ? (
          <EmptyState icon={<ReceiptIcon />} title="No bills yet" description="Add rent, internet, or electricity to start tracking due dates." />
        ) : (
          <ul className="bill-list">
            {bills.map((bill) => {
              const status = getStatus(bill)
              const days = daysUntil(bill.nextDueDate)
              return (
                <li key={bill.id} className="bill-item">
                  <div className="bill-item-main">
                    <strong>{bill.name}</strong>
                    <span className="text-muted">
                      {formatCurrency(bill.amount)} · {bill.frequency} · responsible: {nameOf(bill.responsibleId)}
                    </span>
                  </div>
                  <div className="bill-item-status">
                    <Badge tone={STATUS_TONE[status]}>
                      {status === 'paid'
                        ? 'Paid'
                        : status === 'overdue'
                          ? `Overdue by ${Math.abs(days)}d`
                          : status === 'due-soon'
                            ? `Due in ${days}d`
                            : `Due ${formatDate(bill.nextDueDate)}`}
                    </Badge>
                    {status !== 'paid' && (
                      <Button size="sm" variant="secondary" icon={<CheckIcon width={14} height={14} />} onClick={() => setPayingBill(bill)}>
                        Mark paid
                      </Button>
                    )}
                    <button type="button" className="icon-button" onClick={() => setConfirmDeleteId(bill.id)} aria-label="Delete bill">
                      <TrashIcon width={16} height={16} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <BillFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        members={members}
        onSubmit={(payload) => { addBill(payload); toast.success('Bill added') }}
      />
      <MarkPaidModal
        bill={payingBill}
        members={members}
        onClose={() => setPayingBill(null)}
        onSubmit={(bill, opts) => { markPaid(bill, opts); toast.success(`${bill.name} marked as paid`) }}
      />
      <ConfirmDialog
        open={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        title="Delete this bill?"
        message="This won't affect expenses already created from past payments."
        onConfirm={() => { deleteBill(confirmDeleteId); toast.success('Bill deleted') }}
      />
    </div>
  )
}
