import { KEYS, insert, update, remove, query } from './storageService'
import { generateId } from '../utils/id'
import { daysUntil, formatCurrency } from '../utils/formatters'
import { createExpense } from './expenseService'
import { logActivity } from './activityService'
import { notify } from './notificationService'

export const BILL_FREQUENCIES = ['monthly', 'weekly', 'yearly', 'custom']
export const BILL_CATEGORIES = ['Rent', 'Utilities', 'Internet', 'Subscriptions', 'Other']

export function computeNextDueDate(fromIso, frequency) {
  const date = new Date(fromIso)
  switch (frequency) {
    case 'monthly':
      date.setMonth(date.getMonth() + 1)
      return date.toISOString()
    case 'weekly':
      date.setDate(date.getDate() + 7)
      return date.toISOString()
    case 'yearly':
      date.setFullYear(date.getFullYear() + 1)
      return date.toISOString()
    default:
      return null // one-off/variable bills don't auto-recur
  }
}

// Derives display status. Recurring bills never persist "paid" — once paid, their
// nextDueDate simply rolls forward and they become "upcoming" again for the new cycle.
// One-off/variable bills (frequency "custom") persist a terminal "paid" status.
export function getBillStatus(bill) {
  if (bill.status === 'paid') return 'paid'
  const days = daysUntil(bill.nextDueDate)
  if (days === null) return 'upcoming'
  if (days < 0) return 'overdue'
  if (days <= 3) return 'due-soon'
  return 'upcoming'
}

export function getBills(householdId) {
  return query(KEYS.bills, (b) => b.householdId === householdId).sort(
    (a, b) => new Date(a.nextDueDate || 0) - new Date(b.nextDueDate || 0)
  )
}

export function createBill(
  { householdId, name, amount, category, frequency, nextDueDate, responsibleId, participants },
  actor
) {
  const bill = {
    id: generateId(),
    householdId,
    name: name.trim(),
    amount: Number(amount),
    category: category || 'Other',
    frequency,
    nextDueDate,
    responsibleId,
    participants,
    status: 'upcoming',
    history: [],
    createdAt: new Date().toISOString(),
  }
  insert(KEYS.bills, bill)
  logActivity(householdId, {
    actorId: actor.id,
    action: `added a recurring bill: ${bill.name} (${formatCurrency(bill.amount)}/${bill.frequency})`,
    targetType: 'bill',
    targetId: bill.id,
  })
  notify(householdId, {
    type: 'bill-added',
    message: `${actor.name} added the bill "${bill.name}"`,
    relatedType: 'bill',
    relatedId: bill.id,
  })
  return bill
}

export function updateBill(id, patch) {
  return update(KEYS.bills, id, patch)
}

export function deleteBill(id, actor, householdId) {
  remove(KEYS.bills, id)
  logActivity(householdId, { actorId: actor.id, action: 'deleted a bill', targetType: 'bill', targetId: id })
}

// Marking a bill paid creates a linked Expense (so it flows through balances and
// settlements like any other shared cost) and advances the bill to its next cycle.
export function markBillPaid(bill, { actualAmount, paidBy } = {}, actor) {
  const amount = actualAmount != null ? Number(actualAmount) : bill.amount
  const payer = paidBy || bill.responsibleId

  const { expense } = createExpense(
    {
      householdId: bill.householdId,
      title: `${bill.name} bill`,
      amount,
      category: bill.category === 'Rent' ? 'Rent' : 'Utilities',
      paidBy: payer,
      participants: bill.participants,
      splitMethod: 'equal',
      splitDetails: {},
      date: new Date().toISOString(),
      notes: `Auto-created from paying the "${bill.name}" bill.`,
    },
    actor
  )

  const historyEntry = { date: new Date().toISOString(), amount, paidBy: payer, expenseId: expense?.id }
  const nextDueDate = computeNextDueDate(bill.nextDueDate, bill.frequency)

  const patch =
    nextDueDate == null
      ? { status: 'paid', amount, history: [...bill.history, historyEntry] }
      : { nextDueDate, amount, history: [...bill.history, historyEntry] }

  const updated = update(KEYS.bills, bill.id, patch)
  logActivity(bill.householdId, {
    actorId: actor.id,
    action: `marked "${bill.name}" as paid`,
    targetType: 'bill',
    targetId: bill.id,
  })
  return updated
}
