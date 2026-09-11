import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { HouseholdProvider } from '../../context/HouseholdContext'

export default function RequireHousehold() {
  const { user } = useAuth()

  if (!user?.currentHouseholdId) {
    return <Navigate to="/onboarding" replace />
  }
  return (
    <HouseholdProvider>
      <Outlet />
    </HouseholdProvider>
  )
}
