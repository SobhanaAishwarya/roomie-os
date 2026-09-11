import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useAuth } from '../context/AuthContext'
import * as choreService from '../services/choreService'

export function useChores() {
  const { household, refreshTick, refresh } = useHousehold()
  const { user } = useAuth()

  const chores = useMemo(() => (household ? choreService.getChores(household.id) : []), [household, refreshTick])

  return {
    chores,
    getAssignee: choreService.getCurrentAssignee,
    getStatus: choreService.getChoreStatus,
    addChore: (payload) => {
      const chore = choreService.createChore({ ...payload, householdId: household.id }, user)
      refresh()
      return chore
    },
    updateChore: (id, patch) => {
      const r = choreService.updateChore(id, patch)
      refresh()
      return r
    },
    completeChore: (chore) => {
      const r = choreService.completeChore(chore, user)
      refresh()
      return r
    },
    reassignChore: (chore, newUserId) => {
      const r = choreService.reassignChore(chore, newUserId, user)
      refresh()
      return r
    },
    deleteChore: (id) => {
      choreService.deleteChore(id, user, household.id)
      refresh()
    },
  }
}
