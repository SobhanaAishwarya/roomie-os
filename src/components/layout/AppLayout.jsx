import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import MobileBottomNav from './MobileBottomNav'
import SearchModal from './SearchModal'
import { useHousehold } from '../../context/HouseholdContext'

export default function AppLayout() {
  const { household, loading } = useHousehold()
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  if (loading) {
    return <div className="app-boot-loading">Loading your household…</div>
  }

  return (
    <div className="app-shell-layout">
      <Sidebar householdName={household?.name} />
      <div className="app-shell-main">
        <Topbar onOpenSearch={() => setSearchOpen(true)} />
        <main className="app-content">
          <Outlet />
        </main>
      </div>
      <MobileBottomNav />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
