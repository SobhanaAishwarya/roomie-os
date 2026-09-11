import { KEYS, getAll, getById, insert, update, remove, removeWhere } from './storageService'
import { generateId } from '../utils/id'
import { addHouseholdToUser, getUsersByIds } from './authService'
import { logActivity } from './activityService'

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no ambiguous 0/O/1/I

function generateInviteCode() {
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]
  }
  return code
}

export function getHousehold(id) {
  return getById(KEYS.households, id)
}

export function createHousehold({ name, city, description, monthlyBudget, numRooms, currency = 'INR' }, owner) {
  const household = {
    id: generateId(),
    name: name.trim(),
    city: city?.trim() || '',
    description: description?.trim() || '',
    monthlyBudget: Number(monthlyBudget) || 0,
    numRooms: Number(numRooms) || 0,
    currency,
    inviteCode: generateInviteCode(),
    ownerId: owner.id,
    members: [{ userId: owner.id, role: 'owner', joinedAt: new Date().toISOString() }],
    rules: [
      { id: generateId(), text: 'Clean shared spaces after use.', addedBy: owner.id, addedAt: new Date().toISOString() },
      { id: generateId(), text: 'Record shared purchases in the app so costs stay fair.', addedBy: owner.id, addedAt: new Date().toISOString() },
    ],
    createdAt: new Date().toISOString(),
  }
  insert(KEYS.households, household)
  addHouseholdToUser(owner.id, household.id)
  logActivity(household.id, { actorId: owner.id, action: 'created the household', targetType: 'household' })
  return household
}

export function joinHousehold(inviteCode, user) {
  const household = getAll(KEYS.households).find(
    (h) => h.inviteCode.toUpperCase() === (inviteCode || '').trim().toUpperCase()
  )
  if (!household) return { ok: false, error: 'No household found with that invite code.' }
  if (household.members.some((m) => m.userId === user.id)) {
    addHouseholdToUser(user.id, household.id)
    return { ok: true, household }
  }
  const updated = update(KEYS.households, household.id, {
    members: [...household.members, { userId: user.id, role: 'member', joinedAt: new Date().toISOString() }],
  })
  addHouseholdToUser(user.id, household.id)
  logActivity(household.id, { actorId: user.id, action: 'joined the household', targetType: 'household' })
  return { ok: true, household: updated }
}

export function updateHousehold(householdId, patch) {
  return update(KEYS.households, householdId, patch)
}

export function addMemberDirectly({ householdId, name, email, role = 'member' }) {
  // Lets an owner/admin add a roommate who signs up later, without an invite-code round trip.
  const household = getHousehold(householdId)
  if (!household) return { ok: false, error: 'Household not found.' }
  const placeholderId = generateId()
  const updated = update(KEYS.households, householdId, {
    members: [
      ...household.members,
      { userId: placeholderId, role, joinedAt: new Date().toISOString(), pendingName: name, pendingEmail: email },
    ],
  })
  return { ok: true, household: updated }
}

export function updateMemberRole(householdId, userId, role) {
  const household = getHousehold(householdId)
  if (!household) return null
  return update(KEYS.households, householdId, {
    members: household.members.map((m) => (m.userId === userId ? { ...m, role } : m)),
  })
}

export function removeMember(householdId, userId) {
  const household = getHousehold(householdId)
  if (!household) return null
  return update(KEYS.households, householdId, {
    members: household.members.filter((m) => m.userId !== userId),
  })
}

export function regenerateInviteCode(householdId) {
  return update(KEYS.households, householdId, { inviteCode: generateInviteCode() })
}

export function addRule(householdId, text, addedBy) {
  const household = getHousehold(householdId)
  if (!household) return null
  const rule = { id: generateId(), text: text.trim(), addedBy, addedAt: new Date().toISOString() }
  return update(KEYS.households, householdId, { rules: [...household.rules, rule] })
}

export function removeRule(householdId, ruleId) {
  const household = getHousehold(householdId)
  if (!household) return null
  return update(KEYS.households, householdId, {
    rules: household.rules.filter((r) => r.id !== ruleId),
  })
}

export function getMembersWithProfiles(household) {
  if (!household) return []
  const users = getUsersByIds(household.members.map((m) => m.userId))
  return household.members.map((m) => {
    const profile = users.find((u) => u.id === m.userId)
    return {
      ...m,
      name: profile?.name || m.pendingName || 'Pending invite',
      email: profile?.email || m.pendingEmail || '',
      isPending: !profile,
    }
  })
}

const DOMAIN_KEYS = [
  KEYS.expenses,
  KEYS.settlements,
  KEYS.bills,
  KEYS.chores,
  KEYS.groceries,
  KEYS.inventory,
  KEYS.maintenance,
  KEYS.notifications,
  KEYS.activities,
]

export function exportHouseholdData(householdId) {
  const household = getHousehold(householdId)
  if (!household) return null
  const data = { household, exportedAt: new Date().toISOString() }
  DOMAIN_KEYS.forEach((key) => {
    data[key] = getAll(key).filter((item) => item.householdId === householdId)
  })
  return data
}

export function deleteHousehold(householdId) {
  DOMAIN_KEYS.forEach((key) => removeWhere(key, (item) => item.householdId === householdId))
  remove(KEYS.households, householdId)
  getAll(KEYS.users)
    .filter((u) => (u.householdIds || []).includes(householdId))
    .forEach((u) => {
      const householdIds = u.householdIds.filter((id) => id !== householdId)
      update(KEYS.users, u.id, {
        householdIds,
        currentHouseholdId: u.currentHouseholdId === householdId ? householdIds[0] || null : u.currentHouseholdId,
      })
    })
}
