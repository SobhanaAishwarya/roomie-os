import { useMemo } from 'react'
import { useHousehold } from '../context/HouseholdContext'
import * as activityService from '../services/activityService'

export function useActivity(limit) {
  const { household, refreshTick } = useHousehold()
  const activities = useMemo(
    () => (household ? activityService.getActivities(household.id, { limit }) : []),
    [household, refreshTick, limit]
  )
  return { activities }
}
