import { useEffect } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { KEYS } from '../services/storageService'

export const DEFAULT_SETTINGS = { theme: 'system', currency: 'INR', notificationsEnabled: true }

export function useTheme() {
  const [settings, setSettings] = useLocalStorage(KEYS.settings, DEFAULT_SETTINGS)
  const theme = settings.theme || 'system'

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'system') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', theme)
  }, [theme])

  return {
    theme,
    setTheme: (t) => setSettings((s) => ({ ...s, theme: t })),
    settings,
    setSettings,
  }
}
