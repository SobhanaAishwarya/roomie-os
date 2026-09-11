import { KEYS, insert, query } from './storageService'
import { generateId } from '../utils/id'

// Called as a side effect from other services after a mutation succeeds, so the
// activity feed reflects what happened regardless of which page triggered it.
export function logActivity(householdId, { actorId, action, targetType, targetId, message }) {
  const entry = {
    id: generateId(),
    householdId,
    actorId,
    action,
    targetType: targetType || null,
    targetId: targetId || null,
    message: message || null,
    createdAt: new Date().toISOString(),
  }
  return insert(KEYS.activities, entry)
}

export function getActivities(householdId, { limit } = {}) {
  const items = query(KEYS.activities, (a) => a.householdId === householdId).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )
  return limit ? items.slice(0, limit) : items
}
