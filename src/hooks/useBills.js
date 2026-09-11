import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useAuth } from '../context/AuthContext'
import * as billService from '../services/billService'

export function useBills() {
  const { household, refreshTick, refresh } = useHousehold()
  const { user } = useAuth()

  const bills = useMemo(() => (household ? billService.getBills(household.id) : []), [household, refreshTick])

  return {
    bills,
    getStatus: billService.getBillStatus,
    addBill: (payload) => {
      const bill = billService.createBill({ ...payload, householdId: household.id }, user)
      refresh()
      return bill
    },
    updateBill: (id, patch) => {
      const r = billService.updateBill(id, patch)
      refresh()
      return r
    },
    deleteBill: (id) => {
      billService.deleteBill(id, user, household.id)
      refresh()
    },
    markPaid: (bill, opts) => {
      const r = billService.markBillPaid(bill, opts, user)
      refresh()
      return r
    },
  }
}
