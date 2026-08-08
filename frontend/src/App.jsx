import { useEffect } from 'react'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { store } from './store'
import { fetchCurrentUser } from './store/authSlice'
import { setCurrentUser, setUserContext } from './store/userSlice'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { PublicRoute } from './routes/PublicRoute'
import { AppLayout } from './layouts/AppLayout'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { DashboardPage } from './pages/app/DashboardPage'
import { ProfilePage } from './pages/app/ProfilePage'
import { AccountsPage } from './pages/app/AccountsPage'
import { SecurityPage } from './pages/app/SecurityPage'
import { PrivacyPage } from './pages/app/PrivacyPage'
import { ActivityPage } from './pages/app/ActivityPage'
import { DevicesPage } from './pages/app/DevicesPage'
import { NotFoundPage } from './pages/NotFoundPage'

function AppBootstrap() {
  const dispatch = useDispatch()
  const token = useSelector((state) => state.auth.token)
  const authStatus = useSelector((state) => state.auth.status)
  const currentUser = useSelector((state) => state.user.currentUser)

  useEffect(() => {
    if (!token || currentUser) return
    if (authStatus !== 'checking' && authStatus !== 'idle') return

    dispatch(fetchCurrentUser())
      .unwrap()
      .then((payload) => {
        if (payload?.user) {
          dispatch(setCurrentUser(payload.user))
        }
        if (payload) {
          dispatch(setUserContext(payload))
        }
      })
      .catch(() => {
        // Session cleanup is handled by the auth interceptor and slice.
      })
  }, [authStatus, currentUser, dispatch, token])

  return null
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/devices" element={<DevicesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

function AppContent() {
  return (
    <BrowserRouter>
      <AppBootstrap />
      <AppRoutes />
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  )
}
