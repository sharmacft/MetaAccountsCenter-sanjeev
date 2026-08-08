import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Loader } from '../components/ui/Loader'

export function PublicRoute() {
  const token = useSelector((state) => state.auth.token)
  const authStatus = useSelector((state) => state.auth.status)

  if (authStatus === 'checking') {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-950 text-slate-100">
        <Loader label="Checking session..." />
      </div>
    )
  }

  if (token && (authStatus === 'authenticated' || authStatus === 'loading')) {
    return <Navigate to="/dashboard" replace />
  }

  return <Outlet />
}
