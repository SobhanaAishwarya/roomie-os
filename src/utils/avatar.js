export const initialOf = (name) => (name || '?').trim().slice(0, 1).toUpperCase()

// Deterministic hue from the name so the same person always gets the same color.
export function colorForName(name) {
  let hash = 0
  for (let i = 0; i < (name || '').length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash) % 360
  return `hsl(${hue}, 60%, 45%)`
}
