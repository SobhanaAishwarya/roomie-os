import { KEYS, insert, update, remove, query } from './storageService'
import { generateId } from '../utils/id'
import { logActivity } from './activityService'
import { notify } from './notificationService'

export const MAINTENANCE_PRIORITIES = ['low', 'medium', 'high']
export const MAINTENANCE_STATUSES = ['reported', 'assigned', 'in-progress', 'resolved']

export function getIssues(householdId) {
  return query(KEYS.maintenance, (m) => m.householdId === householdId).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )
}

export function reportIssue({ householdId, title, description, location, priority }, actor) {
  const issue = {
    id: generateId(),
    householdId,
    title: title.trim(),
    description: description?.trim() || '',
    location: location?.trim() || '',
    priority: priority || 'medium',
    reportedBy: actor.id,
    assignedTo: null,
    status: 'reported',
    createdAt: new Date().toISOString(),
    resolvedAt: null,
    history: [{ date: new Date().toISOString(), status: 'reported', userId: actor.id }],
  }
  insert(KEYS.maintenance, issue)
  logActivity(householdId, {
    actorId: actor.id,
    action: `reported an issue: "${issue.title}"`,
    targetType: 'maintenance',
    targetId: issue.id,
  })
  notify(householdId, {
    type: 'maintenance-reported',
    message: `${actor.name} reported "${issue.title}"`,
    relatedType: 'maintenance',
    relatedId: issue.id,
  })
  return issue
}

export function assignIssue(issue, userId, actor) {
  const updated = update(KEYS.maintenance, issue.id, {
    assignedTo: userId,
    status: 'assigned',
    history: [...issue.history, { date: new Date().toISOString(), status: 'assigned', userId: actor.id }],
  })
  notify(issue.householdId, {
    userId,
    type: 'maintenance-assigned',
    message: `You were assigned to fix "${issue.title}"`,
    relatedType: 'maintenance',
    relatedId: issue.id,
  })
  logActivity(issue.householdId, {
    actorId: actor.id,
    action: `assigned "${issue.title}"`,
    targetType: 'maintenance',
    targetId: issue.id,
  })
  return updated
}

export function updateIssueStatus(issue, status, actor) {
  const patch = {
    status,
    history: [...issue.history, { date: new Date().toISOString(), status, userId: actor.id }],
  }
  if (status === 'resolved') patch.resolvedAt = new Date().toISOString()
  const updated = update(KEYS.maintenance, issue.id, patch)
  logActivity(issue.householdId, {
    actorId: actor.id,
    action: `marked "${issue.title}" as ${status.replace('-', ' ')}`,
    targetType: 'maintenance',
    targetId: issue.id,
  })
  return updated
}

export function deleteIssue(id, actor, householdId) {
  remove(KEYS.maintenance, id)
  logActivity(householdId, { actorId: actor.id, action: 'deleted a maintenance issue', targetType: 'maintenance', targetId: id })
}
