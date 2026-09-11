import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useAuth } from '../context/AuthContext'
import * as settlementService from '../services/settlementService'

export function useSettlements() {
  const { household, members, refreshTick, refresh } = useHousehold()
  const { user } = useAuth()
  const memberIds = useMemo(() => members.map((m) => m.userId), [members])

  const settlements = useMemo(
    () => (household ? settlementService.getSettlements(household.id) : []),
    [household, refreshTick]
  )
  const balances = useMemo(
    () => (household ? settlementService.getHouseholdBalances(household.id, memberIds) : {}),
    [household, memberIds, refreshTick]
  )
  const suggestions = useMemo(
    () => (household ? settlementService.getSuggestedSettlements(household.id, memberIds) : []),
    [household, memberIds, refreshTick]
  )

  return {
    settlements,
    balances,
    suggestions,
    myBalance: balances[user?.id]?.balance || 0,
    recordSettlement: (payload) => {
      const result = settlementService.recordSettlement({ ...payload, householdId: household.id }, user)
      refresh()
      return result
    },
    removeSettlement: (id) => {
      settlementService.removeSettlement(id)
      refresh()
    },
  }
}
