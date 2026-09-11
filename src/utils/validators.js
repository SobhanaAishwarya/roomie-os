export const isRequired = (value) => (typeof value === 'string' ? value.trim().length > 0 : value != null)

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim())
}

export function isPositiveNumber(value) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0
}

export function isNonNegativeNumber(value) {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0
}

// Returns { score: 0-4, label } for a simple, explainable password-strength meter.
// This is a UX signal only — it has no bearing on real security since there is no backend.
export function passwordStrength(password) {
  const pwd = password || ''
  let score = 0
  if (pwd.length >= 8) score++
  if (/[A-Z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd)) score++
  if (/[^A-Za-z0-9]/.test(pwd)) score++

  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
  return { score, label: labels[score] }
}

export function isFutureOrTodayDate(isoDateString) {
  if (!isoDateString) return false
  const date = new Date(isoDateString)
  if (Number.isNaN(date.getTime())) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  date.setHours(0, 0, 0, 0)
  return date.getTime() >= today.getTime()
}

export function isDuplicateName(name, existingNames) {
  const normalized = (name || '').trim().toLowerCase()
  return existingNames.some((n) => n.trim().toLowerCase() === normalized)
}

export function minLength(value, min) {
  return (value || '').trim().length >= min
}
