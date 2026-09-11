import { KEYS, getAll, insert, query, readValue, update, writeValue, removeValue } from './storageService'
import { generateId } from '../utils/id'
import { isValidEmail } from '../utils/validators'

// DEMO-ONLY AUTH: there is no backend, so passwords are stored as plain strings in
// localStorage purely to simulate a signup/login/session flow end to end. This is NOT
// production-secure authentication — see README "Authentication approach". Swapping
// this module out for real JWT/OAuth calls should not require touching any component,
// since UI code only ever talks to AuthContext, never to this file or localStorage directly.

function sanitizeUser(user) {
  if (!user) return null
  const { password: _password, ...safe } = user
  return safe
}

export function findUserByEmail(email) {
  return getAll(KEYS.users).find((u) => u.email.toLowerCase() === (email || '').toLowerCase()) || null
}

export function signup({ name, email, password }) {
  if (findUserByEmail(email)) {
    return { ok: false, error: 'An account with that email already exists.' }
  }
  const user = {
    id: generateId(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    householdIds: [],
    currentHouseholdId: null,
    createdAt: new Date().toISOString(),
  }
  insert(KEYS.users, user)
  writeValue(KEYS.session, { userId: user.id })
  return { ok: true, user: sanitizeUser(user) }
}

export function login({ email, password }) {
  const user = findUserByEmail(email)
  if (!user || user.password !== password) {
    return { ok: false, error: 'Incorrect email or password.' }
  }
  writeValue(KEYS.session, { userId: user.id })
  return { ok: true, user: sanitizeUser(user) }
}

export function logout() {
  removeValue(KEYS.session)
}

export function getCurrentUser() {
  const session = readValue(KEYS.session)
  if (!session?.userId) return null
  const user = getAll(KEYS.users).find((u) => u.id === session.userId)
  return sanitizeUser(user)
}

// Deliberately does not reveal whether the email exists (standard practice to avoid
// account enumeration) — always reports success. Since there's no email backend, the
// UI offers an in-place demo reset instead of a real emailed link.
export function requestPasswordReset(email) {
  return { ok: isValidEmail(email) }
}

export function resetPassword({ email, newPassword }) {
  const user = findUserByEmail(email)
  if (!user) return { ok: false, error: 'No account found for that email.' }
  update(KEYS.users, user.id, { password: newPassword })
  return { ok: true }
}

export function updateProfile(userId, patch) {
  const updated = update(KEYS.users, userId, patch)
  return sanitizeUser(updated)
}

export function setCurrentHousehold(userId, householdId) {
  const updated = update(KEYS.users, userId, { currentHouseholdId: householdId })
  return sanitizeUser(updated)
}

export function addHouseholdToUser(userId, householdId) {
  const user = getAll(KEYS.users).find((u) => u.id === userId)
  if (!user) return null
  const householdIds = Array.from(new Set([...(user.householdIds || []), householdId]))
  const updated = update(KEYS.users, userId, { householdIds, currentHouseholdId: householdId })
  return sanitizeUser(updated)
}

export function getUsersByIds(ids) {
  return query(KEYS.users, (u) => ids.includes(u.id)).map(sanitizeUser)
}
