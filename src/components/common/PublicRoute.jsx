import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Keeps a logged-in user from landing back on Login/Signup/ForgotPassword.
export default function PublicRoute() {
  const { isAuthenticated, user } = useAuth()
  if (isAuthenticated) {
    return <Navigate to={user?.currentHouseholdId ? '/dashboard' : '/onboarding'} replace />
  }
  return <Outlet />
}
