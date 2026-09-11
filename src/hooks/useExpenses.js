import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useAuth } from '../context/AuthContext'
import * as expenseService from '../services/expenseService'

export function useExpenses() {
  const { household, refreshTick, refresh } = useHousehold()
  const { user } = useAuth()

  const expenses = useMemo(() => (household ? expenseService.getExpenses(household.id) : []), [household, refreshTick])

  return {
    expenses,
    addExpense: (payload) => {
      const result = expenseService.createExpense({ ...payload, householdId: household.id }, user)
      if (result.ok) refresh()
      return result
    },
    updateExpense: (id, patch) => {
      const r = expenseService.updateExpense(id, patch)
      refresh()
      return r
    },
    deleteExpense: (id) => {
      expenseService.deleteExpense(id, user, household.id)
      refresh()
    },
  }
}
