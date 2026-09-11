import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useAuth } from './AuthContext'
import * as householdService from '../services/householdService'

const HouseholdContext = createContext(null)

export function HouseholdProvider({ children }) {
  const { user, setCurrentHousehold: persistCurrentHousehold } = useAuth()
  const [household, setHousehold] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshTick, setRefreshTick] = useState(0)

  const bumpRefresh = () => setRefreshTick((t) => t + 1)

  useEffect(() => {
    setLoading(true)
    if (!user?.currentHouseholdId) {
      setHousehold(null)
      setLoading(false)
      return
    }
    const timer = setTimeout(() => {
      setHousehold(householdService.getHousehold(user.currentHouseholdId))
      setLoading(false)
    }, 200) // small, real delay — lets first-load Skeletons mean something
    return () => clearTimeout(timer)
  }, [user?.currentHouseholdId, refreshTick])

  const members = useMemo(() => householdService.getMembersWithProfiles(household), [household, refreshTick])
  const myMembership = useMemo(() => members.find((m) => m.userId === user?.id), [members, user?.id])
  const role = myMembership?.role || 'member'

  const withRefresh = (fn) => (...args) => {
    const result = fn(...args)
    bumpRefresh()
    return result
  }

  const value = {
    household,
    members,
    role,
    loading,
    refreshTick,
    refresh: bumpRefresh,
    currentUser: user,
    createHousehold: (payload) => {
      const created = householdService.createHousehold(payload, user)
      persistCurrentHousehold(created.id)
      return created
    },
    joinHousehold: (inviteCode) => {
      const result = householdService.joinHousehold(inviteCode, user)
      if (result.ok) persistCurrentHousehold(result.household.id)
      return result
    },
    switchHousehold: (householdId) => persistCurrentHousehold(householdId),
    updateHousehold: withRefresh((patch) => householdService.updateHousehold(household.id, patch)),
    addMemberDirectly: withRefresh((payload) => householdService.addMemberDirectly({ householdId: household.id, ...payload })),
    updateMemberRole: withRefresh((userId, newRole) => householdService.updateMemberRole(household.id, userId, newRole)),
    removeMember: withRefresh((userId) => householdService.removeMember(household.id, userId)),
    regenerateInviteCode: withRefresh(() => householdService.regenerateInviteCode(household.id)),
    addRule: withRefresh((text) => householdService.addRule(household.id, text, user.id)),
    removeRule: withRefresh((ruleId) => householdService.removeRule(household.id, ruleId)),
    exportData: () => householdService.exportHouseholdData(household.id),
    deleteHousehold: () => {
      householdService.deleteHousehold(household.id)
      persistCurrentHousehold(null)
    },
  }

  return <HouseholdContext.Provider value={value}>{children}</HouseholdContext.Provider>
}

export function useHousehold() {
  const ctx = useContext(HouseholdContext)
  if (!ctx) throw new Error('useHousehold must be used within a HouseholdProvider')
  return ctx
}
