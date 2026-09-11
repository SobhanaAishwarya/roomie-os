import { KEYS, getAll, insert, query, update } from './storageService'
import { generateId } from '../utils/id'
import { daysUntil } from '../utils/formatters'

// `userId: null` means "visible to every member of the household" (e.g. a new bill).
export function notify(householdId, { userId = null, type, message, relatedType, relatedId }) {
  const entry = {
    id: generateId(),
    householdId,
    userId,
    type,
    message,
    relatedType: relatedType || null,
    relatedId: relatedId || null,
    read: false,
    createdAt: new Date().toISOString(),
  }
  return insert(KEYS.notifications, entry)
}

export function getStoredNotifications(householdId, userId) {
  return query(
    KEYS.notifications,
    (n) => n.householdId === householdId && (n.userId === null || n.userId === userId)
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function markRead(id) {
  return update(KEYS.notifications, id, { read: true })
}

export function markAllRead(householdId, userId) {
  getStoredNotifications(householdId, userId).forEach((n) => update(KEYS.notifications, n.id, { read: true }))
}

export function getUnreadCount(householdId, userId) {
  return getStoredNotifications(householdId, userId).filter((n) => !n.read).length
}

// Ephemeral, computed-on-read reminders (due-soon/overdue bills, overdue chores) — not
// stored, so they never go stale and never need cleanup. Merged with stored notifications
// for display, but excluded from the unread count (they're always "current state").
export function computeReminders(householdId) {
  const reminders = []

  getAll(KEYS.bills)
    .filter((b) => b.householdId === householdId && b.status !== 'paid')
    .forEach((bill) => {
      const days = daysUntil(bill.nextDueDate)
      if (days === null) return
      if (days < 0) {
        reminders.push({
          id: `reminder-bill-${bill.id}`,
          type: 'bill-overdue',
          message: `${bill.name} is overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'}.`,
          relatedType: 'bill',
          relatedId: bill.id,
          createdAt: bill.nextDueDate,
          computed: true,
        })
      } else if (days <= 3) {
        reminders.push({
          id: `reminder-bill-${bill.id}`,
          type: 'bill-due-soon',
          message: days === 0 ? `${bill.name} is due today.` : `${bill.name} is due in ${days} day${days === 1 ? '' : 's'}.`,
          relatedType: 'bill',
          relatedId: bill.id,
          createdAt: bill.nextDueDate,
          computed: true,
        })
      }
    })

  getAll(KEYS.chores)
    .filter((c) => c.householdId === householdId && c.status !== 'done')
    .forEach((chore) => {
      const days = daysUntil(chore.dueDate)
      if (days !== null && days < 0) {
        reminders.push({
          id: `reminder-chore-${chore.id}`,
          type: 'chore-overdue',
          message: `${chore.title} is overdue.`,
          relatedType: 'chore',
          relatedId: chore.id,
          createdAt: chore.dueDate,
          computed: true,
        })
      }
    })

  return reminders.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
}
