import { createContext, useContext, useState } from 'react'
import * as authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser())

  const refreshUser = () => setUser(authService.getCurrentUser())

  const signup = (payload) => {
    const result = authService.signup(payload)
    if (result.ok) setUser(result.user)
    return result
  }

  const login = (payload) => {
    const result = authService.login(payload)
    if (result.ok) setUser(result.user)
    return result
  }

  const logout = () => {
    authService.logout()
    setUser(null)
  }

  const updateProfile = (patch) => {
    if (!user) return null
    const updated = authService.updateProfile(user.id, patch)
    setUser(updated)
    return updated
  }

  const setCurrentHousehold = (householdId) => {
    if (!user) return null
    const updated = authService.setCurrentHousehold(user.id, householdId)
    setUser(updated)
    return updated
  }

  const value = {
    user,
    isAuthenticated: !!user,
    refreshUser,
    signup,
    login,
    logout,
    updateProfile,
    setCurrentHousehold,
    requestPasswordReset: authService.requestPasswordReset,
    resetPassword: authService.resetPassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
