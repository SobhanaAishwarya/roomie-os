import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useAuth } from '../context/AuthContext'
import * as notificationService from '../services/notificationService'

export function useNotifications() {
  const { household, refreshTick, refresh } = useHousehold()
  const { user } = useAuth()

  const stored = useMemo(
    () => (household ? notificationService.getStoredNotifications(household.id, user.id) : []),
    [household, user?.id, refreshTick]
  )
  const reminders = useMemo(
    () => (household ? notificationService.computeReminders(household.id) : []),
    [household, refreshTick]
  )
  const unreadCount = useMemo(
    () => (household ? notificationService.getUnreadCount(household.id, user.id) : 0),
    [household, user?.id, refreshTick]
  )

  return {
    notifications: [...reminders, ...stored].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    unreadCount,
    markRead: (id) => {
      notificationService.markRead(id)
      refresh()
    },
    markAllRead: () => {
      notificationService.markAllRead(household.id, user.id)
      refresh()
    },
  }
}
