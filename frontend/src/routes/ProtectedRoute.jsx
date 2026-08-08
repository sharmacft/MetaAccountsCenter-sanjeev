import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Loader } from '../components/ui/Loader'

export function ProtectedRoute() {
  const location = useLocation()
  const token = useSelector((state) => state.auth.token)
  const authStatus = useSelector((state) => state.auth.status)
  const currentUser = useSelector((state) => state.user.currentUser)

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (authStatus === 'checking' || authStatus === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-950 text-slate-100">
        <Loader label="Loading your account..." />
      </div>
    )
  }

  if (!currentUser && authStatus === 'idle') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
