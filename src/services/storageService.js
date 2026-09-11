// Generic, namespaced localStorage persistence. Every domain service (expenseService,
// choreService, ...) goes through this module instead of touching localStorage directly —
// that's the seam where a real backend can be swapped in later (see README).
const PREFIX = 'roomieos_'

export const KEYS = {
  users: 'users',
  session: 'session',
  households: 'households',
  expenses: 'expenses',
  settlements: 'settlements',
  bills: 'bills',
  chores: 'chores',
  groceries: 'groceries',
  inventory: 'inventory',
  maintenance: 'maintenance',
  notifications: 'notifications',
  activities: 'activities',
  settings: 'settings',
}

function fullKey(key) {
  return `${PREFIX}${key}`
}

export function readCollection(key) {
  try {
    const raw = localStorage.getItem(fullKey(key))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function writeCollection(key, items) {
  try {
    localStorage.setItem(fullKey(key), JSON.stringify(items))
  } catch {
    // Storage unavailable or quota exceeded — data simply won't persist this write.
  }
}

export function readValue(key) {
  try {
    const raw = localStorage.getItem(fullKey(key))
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function writeValue(key, value) {
  try {
    localStorage.setItem(fullKey(key), JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function removeValue(key) {
  try {
    localStorage.removeItem(fullKey(key))
  } catch {
    // ignore
  }
}

export function getAll(key) {
  return readCollection(key)
}

export function getById(key, id) {
  return readCollection(key).find((item) => item.id === id) || null
}

export function query(key, predicate) {
  return readCollection(key).filter(predicate)
}

export function insert(key, item) {
  const items = readCollection(key)
  items.push(item)
  writeCollection(key, items)
  return item
}

export function insertMany(key, newItems) {
  const items = readCollection(key)
  items.push(...newItems)
  writeCollection(key, items)
  return newItems
}

export function update(key, id, patch) {
  const items = readCollection(key)
  let updated = null
  const next = items.map((item) => {
    if (item.id !== id) return item
    updated = { ...item, ...patch }
    return updated
  })
  writeCollection(key, next)
  return updated
}

export function remove(key, id) {
  const items = readCollection(key)
  writeCollection(
    key,
    items.filter((item) => item.id !== id)
  )
}

export function removeWhere(key, predicate) {
  const items = readCollection(key)
  writeCollection(
    key,
    items.filter((item) => !predicate(item))
  )
}

// Wipes every RoomieOS key — used by "reset/delete household" and "clear demo data".
export function clearAll() {
  Object.values(KEYS).forEach((key) => removeValue(key))
}

// Small artificial delay so page-level data hooks have a genuine (if brief) loading
// state to show a Skeleton for, instead of loading states being purely decorative.
export function simulateLatency(ms = 250) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
