import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircleIcon, AlertTriangleIcon, InfoIcon, XIcon } from '../components/common/icons'

const ToastContext = createContext(null)

const ICONS = { success: CheckCircleIcon, error: AlertTriangleIcon, info: InfoIcon }

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const push = useCallback(
    (message, { type = 'success', duration = 3500 } = {}) => {
      const id = Math.random().toString(36).slice(2)
      setToasts((prev) => [...prev, { id, message, type }])
      if (duration) setTimeout(() => remove(id), duration)
      return id
    },
    [remove]
  )

  const toast = useMemo(
    () => ({
      success: (msg, opts) => push(msg, { ...opts, type: 'success' }),
      error: (msg, opts) => push(msg, { ...opts, type: 'error' }),
      info: (msg, opts) => push(msg, { ...opts, type: 'info' }),
    }),
    [push]
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {createPortal(
        <div className="toast-stack">
          {toasts.map((t) => {
            const Icon = ICONS[t.type] || InfoIcon
            return (
              <div key={t.id} className={`toast toast-${t.type}`}>
                <Icon width={18} height={18} />
                <span>{t.message}</span>
                <button type="button" onClick={() => remove(t.id)} aria-label="Dismiss">
                  <XIcon width={14} height={14} />
                </button>
              </div>
            )
          })}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within a ToastProvider')
  return ctx
}
