import { useEffect, useState, useTransition } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { X } from 'lucide-react'
import { Sidebar } from '../components/layout/Sidebar'
import { Header } from '../components/layout/Header'
import { Button } from '../components/ui/Button'
import { logout } from '../store/authSlice'
import { clearUserState } from '../store/userSlice'

const titles = {
  '/dashboard': ['Dashboard', 'Overview of your account center'],
  '/profile': ['Personal Details', 'Manage the identity tied to your account'],
  '/accounts': ['Connected Accounts', 'Review and manage linked providers'],
  '/security': ['Password & Security', 'Password, sessions, and two-factor controls'],
  '/privacy': ['Privacy', 'Visibility and sharing preferences'],
  '/activity': ['Activity History', 'Audit trail for recent account events'],
  '/devices': ['Devices', 'Manage active device sessions'],
}

export function AppLayout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [, startTransition] = useTransition()
  const currentUser = useSelector((state) => state.user.currentUser)
  const authStatus = useSelector((state) => state.auth.status)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      startTransition(() => {
        setMobileOpen(false)
      })
    }, 0)

    return () => window.clearTimeout(timer)
  }, [location.pathname, startTransition])

  const [title, subtitle] = titles[location.pathname] || ['Dashboard', 'Your account center']

  const handleLogout = async () => {
    await dispatch(logout())
    dispatch(clearUserState())
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <div className="app-shell__grid">
        <div className="app-shell__sidebar d-none d-lg-block">
          <Sidebar user={currentUser} onLogout={handleLogout} />
        </div>

        <div className="app-shell__content">
          <Header
            title={title}
            subtitle={subtitle}
            currentUser={currentUser}
            loading={authStatus === 'loading' || authStatus === 'checking'}
            onMenuClick={() => setMobileOpen(true)}
            onRefresh={() => window.dispatchEvent(new Event('mac:refresh'))}
          />

          <main className="app-shell__main">
            <Outlet />
          </main>
        </div>
      </div>

      {mobileOpen ? (
        <div className="app-shell__drawer-backdrop d-lg-none">
          <div className="app-shell__drawer">
            <div className="position-relative h-100">
              <Sidebar user={currentUser} onLogout={handleLogout} mobile onNavigate={() => setMobileOpen(false)} />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-4 top-4"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
              >
                <X size={18} />
              </Button>
            </div>
          </div>
          <button type="button" className="app-shell__drawer-close" onClick={() => setMobileOpen(false)} aria-label="Close drawer" />
        </div>
      ) : null}
    </div>
  )
}
