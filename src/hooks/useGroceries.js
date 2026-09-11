import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useAuth } from '../context/AuthContext'
import * as groceryService from '../services/groceryService'

export function useGroceries() {
  const { household, refreshTick, refresh } = useHousehold()
  const { user } = useAuth()

  const groceries = useMemo(
    () => (household ? groceryService.getGroceries(household.id) : []),
    [household, refreshTick]
  )

  return {
    groceries,
    addItem: (payload) => {
      const item = groceryService.addGroceryItem({ ...payload, householdId: household.id }, user)
      refresh()
      return item
    },
    markPurchased: (id) => {
      const r = groceryService.markPurchased(id, user, household.id)
      refresh()
      return r
    },
    unmarkPurchased: (id) => {
      const r = groceryService.unmarkPurchased(id)
      refresh()
      return r
    },
    deleteItem: (id) => {
      groceryService.deleteGroceryItem(id, user, household.id)
      refresh()
    },
  }
}
