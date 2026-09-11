import { KEYS, insert, update, remove, query } from './storageService'
import { generateId } from '../utils/id'
import { logActivity } from './activityService'
import { notify } from './notificationService'

export const CHORE_PRIORITIES = ['low', 'medium', 'high']

// Deterministic weekly cycle index from a start date — no cron job needed to "advance"
// a rotation; whoever is due just falls out of the current date.
function getWeekKey(startIso) {
  const start = new Date(startIso || new Date())
  const weeks = Math.floor((Date.now() - start.getTime()) / (7 * 86400000))
  return String(Math.max(weeks, 0))
}

export function getCurrentAssignee(chore) {
  if (!chore.recurring?.enabled || !chore.rotationGroup?.length) return chore.assignedTo
  const weekKey = getWeekKey(chore.rotationStartDate || chore.createdAt)
  if (chore.overrides?.[weekKey]) return chore.overrides[weekKey]
  const index = Number(weekKey) % chore.rotationGroup.length
  return chore.rotationGroup[index]
}

export function getChoreStatus(chore) {
  if (!chore.recurring?.enabled) return chore.status
  const weekKey = getWeekKey(chore.rotationStartDate || chore.createdAt)
  return (chore.completedWeeks || []).includes(weekKey) ? 'done' : 'pending'
}

export function getChores(householdId) {
  return query(KEYS.chores, (c) => c.householdId === householdId).sort(
    (a, b) => new Date(a.dueDate || 0) - new Date(b.dueDate || 0)
  )
}

export function createChore(
  { householdId, title, description, dueDate, priority, recurring, rotationGroup, assignedTo },
  actor
) {
  const isRecurring = !!recurring?.enabled
  const chore = {
    id: generateId(),
    householdId,
    title: title.trim(),
    description: description?.trim() || '',
    dueDate: dueDate || null,
    priority: priority || 'medium',
    status: 'pending',
    recurring: isRecurring ? { enabled: true, frequency: 'weekly' } : { enabled: false },
    rotationGroup: isRecurring ? rotationGroup : [],
    rotationStartDate: new Date().toISOString(),
    overrides: {},
    completedWeeks: [],
    assignedTo: isRecurring ? null : assignedTo,
    history: [],
    createdAt: new Date().toISOString(),
  }
  insert(KEYS.chores, chore)

  logActivity(householdId, {
    actorId: actor.id,
    action: `added the chore "${chore.title}"`,
    targetType: 'chore',
    targetId: chore.id,
  })
  const assignee = getCurrentAssignee(chore)
  if (assignee) {
    notify(householdId, {
      userId: assignee,
      type: 'chore-assigned',
      message: `You were assigned "${chore.title}"`,
      relatedType: 'chore',
      relatedId: chore.id,
    })
  }
  return chore
}

export function completeChore(chore, actor) {
  let updated
  if (chore.recurring?.enabled) {
    const weekKey = getWeekKey(chore.rotationStartDate)
    const completedWeeks = Array.from(new Set([...(chore.completedWeeks || []), weekKey]))
    updated = update(KEYS.chores, chore.id, {
      completedWeeks,
      history: [...chore.history, { date: new Date().toISOString(), userId: actor.id, action: 'completed' }],
    })
  } else {
    updated = update(KEYS.chores, chore.id, {
      status: 'done',
      history: [...chore.history, { date: new Date().toISOString(), userId: actor.id, action: 'completed' }],
    })
  }
  logActivity(chore.householdId, {
    actorId: actor.id,
    action: `completed "${chore.title}"`,
    targetType: 'chore',
    targetId: chore.id,
  })
  return updated
}

export function reassignChore(chore, newUserId, actor) {
  let updated
  if (chore.recurring?.enabled) {
    const weekKey = getWeekKey(chore.rotationStartDate)
    updated = update(KEYS.chores, chore.id, { overrides: { ...chore.overrides, [weekKey]: newUserId } })
  } else {
    updated = update(KEYS.chores, chore.id, { assignedTo: newUserId })
  }
  logActivity(chore.householdId, {
    actorId: actor.id,
    action: `reassigned "${chore.title}"`,
    targetType: 'chore',
    targetId: chore.id,
  })
  notify(chore.householdId, {
    userId: newUserId,
    type: 'chore-assigned',
    message: `You were assigned "${chore.title}"`,
    relatedType: 'chore',
    relatedId: chore.id,
  })
  return updated
}

export function updateChore(id, patch) {
  return update(KEYS.chores, id, patch)
}

export function deleteChore(id, actor, householdId) {
  remove(KEYS.chores, id)
  logActivity(householdId, { actorId: actor.id, action: 'deleted a chore', targetType: 'chore', targetId: id })
}
