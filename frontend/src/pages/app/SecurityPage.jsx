import { useCallback, useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ShieldCheck, KeyRound, MonitorSmartphone } from 'lucide-react'
import { securityService } from '../../services/securityService'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Loader } from '../../components/ui/Loader'
import { EmptyState } from '../../components/ui/EmptyState'
import { SessionCard } from '../../components/ui/SessionCard'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Toast } from '../../components/ui/Toast'

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.'),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match.',
  })

function SectionCard({ icon: Icon, title, description, children }) {
  return (
    <section className="page-card">
      <div className="page-card__body">
        <div className="d-flex align-items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-3 bg-cyan-400/10 text-cyan-100 ring-1 ring-cyan-300/15">
          <Icon size={18} />
          </span>
          <div>
            <h3 className="h4 mb-2 text-white">{title}</h3>
            <p className="mb-0 small text-slate-300">{description}</p>
          </div>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </section>
  )
}

export function SecurityPage() {
  const [security, setSecurity] = useState(null)
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [pendingRemove, setPendingRemove] = useState(null)
  const [logoutAllOpen, setLogoutAllOpen] = useState(false)
  const [toast, setToast] = useState({ open: false, title: '', description: '' })

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const loadSecurity = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [securityData, sessionData] = await Promise.all([
        securityService.getSecurity(),
        securityService.getSessions(),
      ])
      setSecurity(securityData)
      setSessions(Array.isArray(sessionData) ? sessionData : sessionData?.items || [])
    } catch (err) {
      setError(err?.message || 'Unable to load security data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadSecurity()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadSecurity])

  useEffect(() => {
    const handler = () => loadSecurity()
    window.addEventListener('mac:refresh', handler)
    return () => window.removeEventListener('mac:refresh', handler)
  }, [loadSecurity])

  const currentSessions = useMemo(() => {
    return sessions || []
  }, [sessions])

  const toggleTwoFactor = async () => {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      const updated = await securityService.updateSecurity({ twoFactorEnabled: !security?.twoFactorEnabled })
      setSecurity((prev) => ({ ...(prev || {}), ...updated }))
      setToast({
        open: true,
        title: 'Two-factor authentication updated',
        description: `2FA is now ${!security?.twoFactorEnabled ? 'enabled' : 'disabled'}.`,
      })
      await loadSecurity()
    } catch (err) {
      setError(err?.message || 'Unable to update 2FA.')
    } finally {
      setSaving(false)
    }
  }

  const onPasswordSubmit = handleSubmit(async (values) => {
    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await securityService.changePassword(values)
      reset({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
      setSuccess('Password changed successfully.')
      setToast({
        open: true,
        title: 'Password updated',
        description: 'Your password was changed through the backend API.',
      })
      await loadSecurity()
    } catch (err) {
      setError(err?.message || 'Unable to change password.')
    } finally {
      setSaving(false)
    }
  })

  const confirmRemoveSession = async () => {
    if (!pendingRemove) return
    setSaving(true)
    setError('')
    try {
      await securityService.removeSession(pendingRemove.id || pendingRemove._id)
      setPendingRemove(null)
      setToast({
        open: true,
        title: 'Session removed',
        description: 'The selected login session was revoked.',
      })
      await loadSecurity()
    } catch (err) {
      setError(err?.message || 'Unable to remove session.')
    } finally {
      setSaving(false)
    }
  }

  const confirmLogoutAll = async () => {
    setSaving(true)
    setError('')
    try {
      await securityService.logoutAllDevices()
      setLogoutAllOpen(false)
      setToast({
        open: true,
        title: 'Logged out from all devices',
        description: 'Every active session has been revoked.',
      })
      await loadSecurity()
    } catch (err) {
      setError(err?.message || 'Unable to log out all devices.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6">
      <section className="page-hero">
        <p className="mb-1 text-uppercase small text-cyan-200 letter-spacing-2">Security center</p>
        <h2 className="page-hero__title">Password and sessions</h2>
        <p className="page-hero__subtitle">Change password, manage 2FA, and review logged-in devices from the backend.</p>
      </section>

      {loading ? <Loader label="Loading security settings..." /> : null}
      {error ? <div className="alert alert-danger mb-0">{error}</div> : null}
      {success ? <div className="alert alert-success mb-0">{success}</div> : null}

      <div className="row g-4">
        <div className="col-12 col-xl-6">
          <SectionCard
            icon={KeyRound}
            title="Password & Security"
            description="Change your password and keep the account protected with current backend settings."
          >
            <form className="row g-3" onSubmit={onPasswordSubmit} noValidate>
              <div className="col-12"><Input label="Current password" type="password" {...register('currentPassword')} error={errors.currentPassword?.message} /></div>
              <div className="col-12 col-md-6"><Input label="New password" type="password" {...register('newPassword')} error={errors.newPassword?.message} /></div>
              <div className="col-12 col-md-6"><Input label="Confirm password" type="password" {...register('confirmPassword')} error={errors.confirmPassword?.message} /></div>
              <div className="col-12">
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving...' : 'Change password'}
                </Button>
              </div>
            </form>
          </SectionCard>
        </div>

        <div className="col-12 col-xl-6">
          <SectionCard
            icon={ShieldCheck}
            title="Two-Factor Authentication"
            description="Turn 2FA on or off and keep the status synchronized with the backend."
          >
            <div className="section-surface d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div>
                <p className="small text-slate-400 mb-1">Current status</p>
                <StatusBadge tone={security?.twoFactorEnabled ? 'success' : 'warning'}>
                  {security?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                </StatusBadge>
              </div>
              <Button type="button" onClick={toggleTwoFactor} disabled={saving}>
                {security?.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
              </Button>
            </div>
          </SectionCard>
        </div>

        <div className="col-12">
          <SectionCard
            icon={MonitorSmartphone}
            title="Where You’re Logged In"
            description="Review active sessions and revoke any device or browser you no longer trust."
          >
            <div className="d-flex flex-wrap gap-3">
              <Button type="button" variant="secondary" onClick={() => setLogoutAllOpen(true)} disabled={saving}>
                Log out of all devices
              </Button>
            </div>

            <div className="mt-4 d-grid gap-3">
              {currentSessions.length ? (
                currentSessions.map((session) => (
                  <SessionCard
                    key={session.id || session._id}
                    session={session}
                    actionLabel="Log out"
                    onRemove={() => setPendingRemove(session)}
                  />
                ))
              ) : (
                <EmptyState
                  title="No active sessions"
                  description="Active sessions from the backend will appear here once you sign in from multiple devices."
                />
              )}
            </div>
          </SectionCard>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title="Log out session"
        description="This will revoke the selected session on the backend."
        confirmLabel="Log out"
        danger
        onConfirm={confirmRemoveSession}
        onClose={() => setPendingRemove(null)}
      />

      <ConfirmDialog
        open={logoutAllOpen}
        title="Log out of all devices"
        description="This will revoke every active session for the account."
        confirmLabel="Log out all"
        danger
        onConfirm={confirmLogoutAll}
        onClose={() => setLogoutAllOpen(false)}
      />

      <Toast
        open={toast.open}
        tone="success"
        title={toast.title}
        description={toast.description}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
      />
    </div>
  )
}
