import { useCallback, useEffect, useMemo, useState } from 'react'
import { Filter, History } from 'lucide-react'
import { activityService } from '../../services/activityService'
import { Button } from '../../components/ui/Button'
import { Loader } from '../../components/ui/Loader'
import { EmptyState } from '../../components/ui/EmptyState'
import { ActivityItem } from '../../components/ui/ActivityItem'
import { Select } from '../../components/ui/Select'
import { StatusBadge } from '../../components/ui/StatusBadge'

const ACTION_TYPES = [
  { label: 'All activity', value: '' },
  { label: 'Login', value: 'LOGIN' },
  { label: 'Logout', value: 'LOGOUT' },
  { label: 'Password changed', value: 'PASSWORD_CHANGED' },
  { label: 'Profile updated', value: 'PROFILE_UPDATED' },
  { label: 'Account connected', value: 'ACCOUNT_CONNECTED' },
  { label: 'Account removed', value: 'ACCOUNT_REMOVED' },
  { label: 'Privacy updated', value: 'PRIVACY_UPDATED' },
  { label: 'Session revoked', value: 'SESSION_REVOKED' },
  { label: 'Logout all devices', value: 'LOGOUT_ALL_DEVICES' },
  { label: 'Registration', value: 'REGISTRATION' },
  { label: '2FA updated', value: 'TWO_FACTOR_UPDATED' },
]

export function ActivityPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activities, setActivities] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 })
  const [actionType, setActionType] = useState('')

  const loadActivity = useCallback(
    async (page = 1, nextFilter = actionType) => {
      setLoading(true)
      setError('')
      try {
        const data = await activityService.list({
          page,
          limit: pagination.limit,
          actionType: nextFilter || undefined,
        })
        setActivities(data?.items || [])
        setPagination(data?.pagination || { page, limit: pagination.limit, total: 0, totalPages: 1 })
      } catch (err) {
        setError(err?.message || 'Unable to load activity history.')
      } finally {
        setLoading(false)
      }
    },
    [actionType, pagination.limit],
  )

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadActivity(1, actionType)
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadActivity, actionType])

  useEffect(() => {
    const handler = () => loadActivity(1, actionType)
    window.addEventListener('mac:refresh', handler)
    return () => window.removeEventListener('mac:refresh', handler)
  }, [loadActivity, actionType])

  const activeFilterLabel = useMemo(() => {
    return ACTION_TYPES.find((item) => item.value === actionType)?.label || 'All activity'
  }, [actionType])

  const gotoPage = (page) => {
    if (page < 1 || page > pagination.totalPages) return
    loadActivity(page, actionType)
  }

  return (
    <div className="grid gap-6">
      <section className="page-hero">
        <p className="mb-1 text-uppercase small text-cyan-200 letter-spacing-2">Activity history</p>
        <h2 className="page-hero__title">Recent events</h2>
        <p className="page-hero__subtitle">Track security, profile, privacy, and device actions from the backend.</p>
      </section>

      <section className="page-card">
        <div className="page-card__body">
          <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
            <StatusBadge tone="info">{activeFilterLabel}</StatusBadge>
            <div className="d-flex flex-wrap gap-3">
              <Button type="button" variant="secondary" onClick={() => loadActivity(1, actionType)} disabled={loading}>
                <Filter size={16} />
                Refresh
              </Button>
              <Button type="button" variant="secondary" onClick={() => setActionType('')} disabled={!actionType || loading}>
                Clear filter
              </Button>
            </div>
          </div>

          <div className="mt-4 page-toolbar">
            <Select label="Action filter" value={actionType} onChange={(event) => setActionType(event.target.value)}>
              {ACTION_TYPES.map((item) => (
                <option key={item.value || 'all'} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </div>

          {loading ? <Loader label="Loading activity..." /> : null}
          {error ? <div className="alert alert-danger mt-4 mb-0">{error}</div> : null}

          <div className="mt-4 d-grid gap-3">
          {activities.length ? (
            activities.map((activity) => <ActivityItem key={activity.id || activity._id} activity={activity} />)
          ) : (
            !loading && (
              <EmptyState
                title="No activity found"
                description="No backend events matched the selected filter."
              />
            )
          )}
          </div>

          <div className="mt-4 d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-4 border border-white/10 bg-slate-950/40 p-3 text-slate-300">
            <p className="mb-0 small">
              Page {pagination.page} of {pagination.totalPages} · {pagination.total} total events
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Button type="button" variant="secondary" disabled={pagination.page <= 1 || loading} onClick={() => gotoPage(pagination.page - 1)}>
                Previous
              </Button>
              <Button type="button" variant="secondary" disabled={pagination.page >= pagination.totalPages || loading} onClick={() => gotoPage(pagination.page + 1)}>
                Next
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
