import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import { useAuth } from '../context/AuthContext'
import * as maintenanceService from '../services/maintenanceService'

export function useMaintenance() {
  const { household, refreshTick, refresh } = useHousehold()
  const { user } = useAuth()

  const issues = useMemo(
    () => (household ? maintenanceService.getIssues(household.id) : []),
    [household, refreshTick]
  )

  return {
    issues,
    reportIssue: (payload) => {
      const issue = maintenanceService.reportIssue({ ...payload, householdId: household.id }, user)
      refresh()
      return issue
    },
    assignIssue: (issue, userId) => {
      const r = maintenanceService.assignIssue(issue, userId, user)
      refresh()
      return r
    },
    updateStatus: (issue, status) => {
      const r = maintenanceService.updateIssueStatus(issue, status, user)
      refresh()
      return r
    },
    deleteIssue: (id) => {
      maintenanceService.deleteIssue(id, user, household.id)
      refresh()
    },
  }
}
