import { KEYS, getAll, insert, update, remove, query } from './storageService'
import { generateId } from '../utils/id'
import { validateSplit } from '../utils/calculations'
import { formatCurrency } from '../utils/formatters'
import { logActivity } from './activityService'
import { notify } from './notificationService'

export const EXPENSE_CATEGORIES = [
  'Rent',
  'Food',
  'Groceries',
  'Utilities',
  'Transport',
  'Cleaning',
  'Entertainment',
  'Maintenance',
  'Other',
]

export function getExpenses(householdId) {
  return query(KEYS.expenses, (e) => e.householdId === householdId).sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  )
}

export function createExpense(
  { householdId, title, amount, category, paidBy, participants, splitMethod, splitDetails, date, notes },
  actor
) {
  const error = validateSplit({ amount, participants, splitMethod, splitDetails })
  if (error) return { ok: false, error }

  const expense = {
    id: generateId(),
    householdId,
    title: title.trim(),
    amount: Number(amount),
    category: category || 'Other',
    paidBy,
    participants,
    splitMethod,
    splitDetails: splitMethod === 'equal' ? {} : splitDetails,
    date: date || new Date().toISOString(),
    notes: notes?.trim() || '',
    createdAt: new Date().toISOString(),
  }
  insert(KEYS.expenses, expense)

  logActivity(householdId, {
    actorId: actor.id,
    action: `added a ${formatCurrency(expense.amount)} ${expense.category.toLowerCase()} expense`,
    targetType: 'expense',
    targetId: expense.id,
    message: expense.title,
  })
  notify(householdId, {
    type: 'expense-added',
    message: `${actor.name} added "${expense.title}" (${formatCurrency(expense.amount)})`,
    relatedType: 'expense',
    relatedId: expense.id,
  })

  return { ok: true, expense }
}

export function updateExpense(id, patch) {
  return update(KEYS.expenses, id, patch)
}

export function deleteExpense(id, actor, householdId) {
  remove(KEYS.expenses, id)
  logActivity(householdId, { actorId: actor.id, action: 'deleted an expense', targetType: 'expense', targetId: id })
}

export function getTotalSpent(householdId, { from, to } = {}) {
  return getExpenses(householdId)
    .filter((e) => (!from || new Date(e.date) >= from) && (!to || new Date(e.date) <= to))
    .reduce((sum, e) => sum + e.amount, 0)
}

export function getCategoryBreakdown(householdId, { from, to } = {}) {
  const expenses = getAll(KEYS.expenses).filter(
    (e) => e.householdId === householdId && (!from || new Date(e.date) >= from) && (!to || new Date(e.date) <= to)
  )
  const totals = {}
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + e.amount
  })
  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount)
}
