import { useCallback, useEffect, useState } from 'react'
import { Laptop } from 'lucide-react'
import { deviceService } from '../../services/deviceService'
import { Button } from '../../components/ui/Button'
import { Loader } from '../../components/ui/Loader'
import { EmptyState } from '../../components/ui/EmptyState'
import { SessionCard } from '../../components/ui/SessionCard'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Toast } from '../../components/ui/Toast'

export function DevicesPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [devices, setDevices] = useState([])
  const [pendingRemove, setPendingRemove] = useState(null)
  const [logoutAllOpen, setLogoutAllOpen] = useState(false)
  const [toast, setToast] = useState({ open: false, title: '', description: '' })

  const loadDevices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await deviceService.list({ page: 1, limit: 50 })
      setDevices(data?.items || [])
    } catch (err) {
      setError(err?.message || 'Unable to load devices.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadDevices()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadDevices])

  useEffect(() => {
    const handler = () => loadDevices()
    window.addEventListener('mac:refresh', handler)
    return () => window.removeEventListener('mac:refresh', handler)
  }, [loadDevices])

  const confirmRemove = async () => {
    if (!pendingRemove) return

    try {
      await deviceService.remove(pendingRemove.id || pendingRemove._id)
      setPendingRemove(null)
      setToast({
        open: true,
        title: 'Device removed',
        description: 'The selected device session was revoked.',
      })
      await loadDevices()
    } catch (err) {
      setError(err?.message || 'Unable to remove device.')
    }
  }

  const confirmLogoutAll = async () => {
    try {
      await deviceService.logoutAll()
      setLogoutAllOpen(false)
      setToast({
        open: true,
        title: 'Logged out of all devices',
        description: 'Every active device session has been revoked.',
      })
      await loadDevices()
    } catch (err) {
      setError(err?.message || 'Unable to log out all devices.')
    }
  }

  return (
    <div className="grid gap-6">
      <section className="page-hero">
        <p className="mb-1 text-uppercase small text-cyan-200 letter-spacing-2">Device management</p>
        <h2 className="page-hero__title">Active sessions</h2>
        <p className="page-hero__subtitle">Review sessions and remove devices that should no longer have access.</p>
      </section>

      <section className="page-card">
        <div className="page-card__body">
          <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
            <StatusBadge tone="info">{devices.length} active</StatusBadge>
            <div className="d-flex flex-wrap gap-3">
              <Button type="button" variant="secondary" onClick={() => setLogoutAllOpen(true)} disabled={loading}>
                Log out of all devices
              </Button>
              <Button type="button" variant="secondary" onClick={loadDevices} disabled={loading}>
                Refresh
              </Button>
            </div>
          </div>

          {loading ? <Loader label="Loading devices..." /> : null}
          {error ? <div className="alert alert-danger mt-4 mb-0">{error}</div> : null}

          <div className="mt-4 d-grid gap-3">
            {devices.length ? (
              devices.map((session) => (
                <SessionCard
                  key={session.id || session._id}
                  session={session}
                  actionLabel="Log out"
                  onRemove={() => setPendingRemove(session)}
                />
              ))
            ) : (
              !loading && (
                <EmptyState
                  title="No active devices"
                  description="Device sessions will appear here after the account is used from a browser or mobile device."
                />
              )
            )}
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title="Log out device"
        description="This will revoke the selected device session."
        confirmLabel="Log out"
        danger
        onConfirm={confirmRemove}
        onClose={() => setPendingRemove(null)}
      />

      <ConfirmDialog
        open={logoutAllOpen}
        title="Log out of all devices"
        description="This will revoke every active device session for the account."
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
