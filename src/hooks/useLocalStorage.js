import { useState } from 'react'
import { readValue, writeValue } from '../services/storageService'

// Generic hook over a single namespaced storageService key — used for cross-cutting
// preferences (theme, currency) rather than domain collections, which go through
// their own service + HouseholdContext instead.
export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    const stored = readValue(key)
    return stored ?? defaultValue
  })

  const update = (next) => {
    const resolved = typeof next === 'function' ? next(value) : next
    setValue(resolved)
    writeValue(key, resolved)
  }

  return [value, update]
}
