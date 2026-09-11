import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ErrorBoundary from './components/common/ErrorBoundary'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import ProtectedRoute from './components/common/ProtectedRoute'
import PublicRoute from './components/common/PublicRoute'
import RequireHousehold from './components/common/RequireHousehold'
import AppLayout from './components/layout/AppLayout'

import Welcome from './pages/Welcome'
import Login from './pages/Login'
import Signup from './pages/Signup'
import ForgotPassword from './pages/ForgotPassword'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Household from './pages/Household'
import Expenses from './pages/Expenses'
import Settlements from './pages/Settlements'
import Bills from './pages/Bills'
import Chores from './pages/Chores'
import Groceries from './pages/Groceries'
import Inventory from './pages/Inventory'
import Maintenance from './pages/Maintenance'
import CalendarPage from './pages/CalendarPage'
import Analytics from './pages/Analytics'
import Members from './pages/Members'
import MemberProfile from './pages/MemberProfile'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'

import './App.css'

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Welcome />} />

              <Route element={<PublicRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route path="/onboarding" element={<Onboarding />} />

                <Route element={<RequireHousehold />}>
                  <Route element={<AppLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/household" element={<Household />} />
                    <Route path="/expenses" element={<Expenses />} />
                    <Route path="/settlements" element={<Settlements />} />
                    <Route path="/bills" element={<Bills />} />
                    <Route path="/chores" element={<Chores />} />
                    <Route path="/groceries" element={<Groceries />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/maintenance" element={<Maintenance />} />
                    <Route path="/calendar" element={<CalendarPage />} />
                    <Route path="/analytics" element={<Analytics />} />
                    <Route path="/members" element={<Members />} />
                    <Route path="/members/:memberId" element={<MemberProfile />} />
                    <Route path="/settings" element={<Settings />} />
                  </Route>
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
