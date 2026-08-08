/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { accountActions } from '../actions/accountActions.js'
import { clearToken, getToken, setToken } from '../helpers/api.js'

const AccountCenterContext = createContext(null)

const DEMO_CREDENTIALS = {
  email: 'sanjeev@example.com',
  password: 'Password@123',
}

const EMPTY_PROFILE = {
  name: '',
  email: '',
  phone: '',
  dob: '',
  profilePicture: '',
}

const EMPTY_PASSWORD = {
  currentPassword: '',
  newPassword: '',
}

const EMPTY_ACCOUNT = {
  provider: 'Facebook',
  accountName: '',
}

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'profile', label: 'Profile' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'security', label: 'Security' },
  { id: 'privacy', label: 'Privacy' },
  { id: 'activity', label: 'Activity' },
  { id: 'devices', label: 'Devices' },
]

export function AccountCenterProvider({ children }) {
  const [authMode, setAuthMode] = useState('login')
  const [activeView, setActiveView] = useState('overview')
  const [token, setAuthToken] = useState(() => getToken())
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(Boolean(getToken()))
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [authForm, setAuthForm] = useState({
    name: 'Sanjeev Kumar',
    email: DEMO_CREDENTIALS.email,
    password: DEMO_CREDENTIALS.password,
  })
  const [dashboard, setDashboard] = useState(null)
  const [profileForm, setProfileForm] = useState(EMPTY_PROFILE)
  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD)
  const [accountForm, setAccountForm] = useState(EMPTY_ACCOUNT)

  const currentUser = dashboard?.profile
  const connectedAccounts = dashboard?.connectedAccounts ?? []
  const recentActivities = dashboard?.recentActivities ?? []
  const connectedDevices = dashboard?.connectedDevices ?? []
  const privacy = dashboard?.privacy ?? {}
  const securityStatus = dashboard?.securityStatus ?? {}

  const metrics = useMemo(() => {
    return [
      { label: 'Connected Accounts', value: connectedAccounts.length, hint: 'Mock social providers' },
      { label: 'Active Sessions', value: securityStatus.activeSessions ?? 0, hint: 'Devices currently logged in' },
      { label: 'Recent Actions', value: recentActivities.length, hint: 'Activity trail in the last fetch' },
      { label: '2FA', value: securityStatus.twoFactorEnabled ? 'On' : 'Off', hint: 'Security center status' },
    ]
  }, [connectedAccounts.length, recentActivities.length, securityStatus.activeSessions, securityStatus.twoFactorEnabled])

  const clearSession = useCallback(() => {
    clearToken()
    setAuthToken('')
    setDashboard(null)
    setActiveView('overview')
  }, [])

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [meResponse, dashboardResponse] = await Promise.all([accountActions.me(), accountActions.dashboard()])
      setDashboard(dashboardResponse.data)
      setProfileForm({
        name: meResponse.data.user.name || '',
        email: meResponse.data.user.email || '',
        phone: meResponse.data.user.phone || '',
        dob: meResponse.data.user.dob || '',
        profilePicture: meResponse.data.user.profilePicture || '',
      })
    } catch (err) {
      clearSession()
      setError(err.message || 'Unable to load your account.')
    } finally {
      setLoading(false)
    }
  }, [clearSession])

  useEffect(() => {
    if (!token) return
    const timer = window.setTimeout(() => {
      loadDashboard()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [token, loadDashboard])

  const handleAuthSubmit = useCallback(
    async (event) => {
      event.preventDefault()
      setBusy(true)
      setError('')
      setNotice('')

      try {
        if (authMode === 'login') {
          const response = await accountActions.login({
            email: authForm.email,
            password: authForm.password,
          })
          setToken(response.data.token)
          setAuthToken(response.data.token)
          setNotice('Logged in successfully.')
        } else if (authMode === 'register') {
          const response = await accountActions.register({
            name: authForm.name,
            email: authForm.email,
            password: authForm.password,
          })
          setToken(response.data.token)
          setAuthToken(response.data.token)
          setNotice('Account created and logged in.')
        } else {
          await accountActions.forgotPassword({ email: authForm.email })
          setNotice('Mock reset link sent to the entered email.')
        }
      } catch (err) {
        setError(err.message || 'Authentication failed.')
      } finally {
        setBusy(false)
      }
    },
    [authForm, authMode],
  )

  const handleLogout = useCallback(async () => {
    try {
      await accountActions.logout()
    } catch {
      // Logout should still clear locally if the API is offline.
    } finally {
      clearSession()
    }
  }, [clearSession])

  const updateProfile = useCallback(
    async (event) => {
      event.preventDefault()
      setBusy(true)
      setError('')
      setNotice('')

      try {
        await accountActions.updateProfile({
          ...profileForm,
          profilePicture: profileForm.profilePicture ? profileForm.profilePicture : null,
        })
        setNotice('Profile updated successfully.')
        await loadDashboard()
      } catch (err) {
        setError(err.message || 'Could not update profile.')
      } finally {
        setBusy(false)
      }
    },
    [loadDashboard, profileForm],
  )

  const addConnectedAccount = useCallback(
    async (event) => {
      event.preventDefault()
      setBusy(true)
      setError('')
      setNotice('')

      try {
        await accountActions.connectAccount(accountForm)
        setAccountForm({ provider: 'Facebook', accountName: '' })
        setNotice('Connected account added.')
        await loadDashboard()
      } catch (err) {
        setError(err.message || 'Could not connect account.')
      } finally {
        setBusy(false)
      }
    },
    [accountForm, loadDashboard],
  )

  const removeAccount = useCallback(
    async (id) => {
      setBusy(true)
      setError('')
      setNotice('')
      try {
        await accountActions.removeAccount(id)
        setNotice('Connected account removed.')
        await loadDashboard()
      } catch (err) {
        setError(err.message || 'Could not remove account.')
      } finally {
        setBusy(false)
      }
    },
    [loadDashboard],
  )

  const saveSecurityToggle = useCallback(async () => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await accountActions.updateSecurity({
        twoFactorEnabled: !securityStatus.twoFactorEnabled,
      })
      setNotice('Security setting updated.')
      await loadDashboard()
    } catch (err) {
      setError(err.message || 'Could not update security.')
    } finally {
      setBusy(false)
    }
  }, [loadDashboard, securityStatus.twoFactorEnabled])

  const changePassword = useCallback(
    async (event) => {
      event.preventDefault()
      setBusy(true)
      setError('')
      setNotice('')

      try {
        await accountActions.changePassword(passwordForm)
        setPasswordForm(EMPTY_PASSWORD)
        setNotice('Password changed in mock mode.')
        await loadDashboard()
      } catch (err) {
        setError(err.message || 'Could not change password.')
      } finally {
        setBusy(false)
      }
    },
    [loadDashboard, passwordForm],
  )

  const logoutAllDevices = useCallback(async () => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await accountActions.logoutAllDevices()
      setNotice('All sessions were logged out.')
      await loadDashboard()
    } catch (err) {
      setError(err.message || 'Could not logout devices.')
    } finally {
      setBusy(false)
    }
  }, [loadDashboard])

  const removeSession = useCallback(
    async (id) => {
      setBusy(true)
      setError('')
      setNotice('')
      try {
        await accountActions.removeSession(id)
        setNotice('Session removed.')
        await loadDashboard()
      } catch (err) {
        setError(err.message || 'Could not remove session.')
      } finally {
        setBusy(false)
      }
    },
    [loadDashboard],
  )

  const savePrivacy = useCallback(
    async (key, value) => {
      setBusy(true)
      setError('')
      setNotice('')
      try {
        await accountActions.updatePrivacy({ [key]: value })
        setNotice('Privacy settings updated.')
        await loadDashboard()
      } catch (err) {
        setError(err.message || 'Could not update privacy.')
      } finally {
        setBusy(false)
      }
    },
    [loadDashboard],
  )

  const removeDevice = useCallback(
    async (id) => {
      setBusy(true)
      setError('')
      setNotice('')
      try {
        await accountActions.removeDevice(id)
        setNotice('Device session removed.')
        await loadDashboard()
      } catch (err) {
        setError(err.message || 'Could not remove device.')
      } finally {
        setBusy(false)
      }
    },
    [loadDashboard],
  )

  const value = {
    authMode,
    setAuthMode,
    activeView,
    setActiveView,
    token,
    busy,
    loading,
    notice,
    error,
    authForm,
    setAuthForm,
    dashboard,
    profileForm,
    setProfileForm,
    passwordForm,
    setPasswordForm,
    accountForm,
    setAccountForm,
    currentUser,
    connectedAccounts,
    recentActivities,
    connectedDevices,
    privacy,
    securityStatus,
    metrics,
    handleAuthSubmit,
    handleLogout,
    updateProfile,
    addConnectedAccount,
    removeAccount,
    saveSecurityToggle,
    changePassword,
    logoutAllDevices,
    removeSession,
    savePrivacy,
    removeDevice,
    loadDashboard,
    clearSession,
    demoCredentials: DEMO_CREDENTIALS,
    navItems: NAV_ITEMS,
  }

  return <AccountCenterContext.Provider value={value}>{children}</AccountCenterContext.Provider>
}

export function useAccountCenter() {
  const context = useContext(AccountCenterContext)
  if (!context) {
    throw new Error('useAccountCenter must be used within AccountCenterProvider')
  }
  return context
}
