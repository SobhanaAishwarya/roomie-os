import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useAuth } from '../context/AuthContext'
import * as inventoryService from '../services/inventoryService'

export function useInventory() {
  const { household, refreshTick, refresh } = useHousehold()
  const { user } = useAuth()

  const inventory = useMemo(
    () => (household ? inventoryService.getInventory(household.id) : []),
    [household, refreshTick]
  )

  return {
    inventory,
    getStatus: inventoryService.getInventoryStatus,
    addItem: (payload) => {
      const item = inventoryService.addInventoryItem({ ...payload, householdId: household.id }, user)
      refresh()
      return item
    },
    setQuantity: (item, quantity) => {
      const r = inventoryService.setQuantity(item, quantity, user)
      refresh()
      return r
    },
    deleteItem: (id) => {
      inventoryService.deleteInventoryItem(id, user, household.id)
      refresh()
    },
  }
}
