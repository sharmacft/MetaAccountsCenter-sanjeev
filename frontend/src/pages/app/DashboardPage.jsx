import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, Link2, ShieldCheck, Smartphone } from 'lucide-react'
import { dashboardService } from '../../services/dashboardService'
import { Loader } from '../../components/ui/Loader'
import { Skeleton } from '../../components/ui/Skeleton'
import { EmptyState } from '../../components/ui/EmptyState'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { ActivityItem } from '../../components/ui/ActivityItem'
import { AccountCard } from '../../components/ui/AccountCard'
import { SessionCard } from '../../components/ui/SessionCard'

function MetricCard({ icon: Icon, label, value, hint }) {
  return (
    <article className="section-surface h-100">
      <div className="d-flex align-items-start justify-content-between gap-3">
        <div>
          <p className="small text-uppercase letter-spacing-2 text-slate-400 mb-2">{label}</p>
          <p className="h2 mb-0 text-white">{value}</p>
        </div>
        {Icon ? (
          <span className="grid h-11 w-11 place-items-center rounded-3 bg-cyan-400/10 text-cyan-100 ring-1 ring-cyan-300/15">
            <Icon size={18} />
          </span>
        ) : null}
      </div>
      <p className="mt-3 mb-0 small text-slate-300">{hint}</p>
    </article>
  )
}

function ProfileSummary({ profile, securityStatus, activeSessions }) {
  const initials = useMemo(() => {
    const name = profile?.name || 'User'
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('')
  }, [profile?.name])

  return (
    <section className="page-card">
      <div className="page-card__body">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
          <div className="d-flex align-items-start gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-4 bg-slate-900 ring-1 ring-white/10">
            {profile?.profilePicture ? (
                <img src={profile.profilePicture} alt={profile?.name || 'Profile'} className="h-100 w-100 object-fit-cover" />
            ) : (
                <span className="h5 mb-0 text-cyan-100">{initials}</span>
            )}
          </div>
            <div>
              <p className="small text-uppercase letter-spacing-2 text-slate-400 mb-2">Profile summary</p>
              <h3 className="h3 mb-2 text-white">{profile?.name || 'Loading profile'}</h3>
              <p className="mb-0 text-slate-300">{profile?.email || 'Loading email...'}</p>
            </div>
          </div>
          <StatusBadge tone={securityStatus?.twoFactorEnabled ? 'success' : 'warning'}>
            {securityStatus?.twoFactorEnabled ? '2FA enabled' : '2FA disabled'}
          </StatusBadge>
        </div>

        <div className="mt-4 row g-3">
          <div className="col-12 col-md-6 col-xl-3"><div className="section-surface h-100"><p className="small text-uppercase text-slate-400 mb-2">Email</p><p className="mb-0 text-white text-break">{profile?.email || 'Not available'}</p></div></div>
          <div className="col-12 col-md-6 col-xl-3"><div className="section-surface h-100"><p className="small text-uppercase text-slate-400 mb-2">Phone</p><p className="mb-0 text-white">{profile?.phone || 'Not available'}</p></div></div>
          <div className="col-12 col-md-6 col-xl-3"><div className="section-surface h-100"><p className="small text-uppercase text-slate-400 mb-2">Active sessions</p><p className="mb-0 text-white">{activeSessions}</p></div></div>
          <div className="col-12 col-md-6 col-xl-3"><div className="section-surface h-100"><p className="small text-uppercase text-slate-400 mb-2">Security status</p><p className="mb-0 text-white">{securityStatus?.twoFactorEnabled ? 'Protected with 2FA' : 'Account needs 2FA'}</p></div></div>
        </div>
      </div>
    </section>
  )
}

export function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dashboard, setDashboard] = useState(null)

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const data = await dashboardService.getDashboard()
      setDashboard(data || null)
    } catch (err) {
      setError(err?.message || 'Unable to load dashboard.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadDashboard()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadDashboard])

  useEffect(() => {
    const handler = () => loadDashboard()
    window.addEventListener('mac:refresh', handler)
    return () => window.removeEventListener('mac:refresh', handler)
  }, [loadDashboard])

  const profile = dashboard?.profile || {}
  const connectedAccounts = dashboard?.connectedAccounts || []
  const recentActivities = dashboard?.recentActivities || []
  const connectedDevices = dashboard?.connectedDevices || []
  const securityStatus = dashboard?.securityStatus || {}

  const metrics = [
    {
      icon: Link2,
      label: 'Connected accounts',
      value: connectedAccounts.length,
      hint: 'Providers linked to this account.',
    },
    {
      icon: ShieldCheck,
      label: 'Security status',
      value: securityStatus.twoFactorEnabled ? 'Protected' : 'Needs attention',
      hint: 'Overall authentication posture from the backend.',
    },
    {
      icon: Activity,
      label: 'Recent activities',
      value: recentActivities.length,
      hint: 'The latest audit events returned by the API.',
    },
    {
      icon: Smartphone,
      label: 'Active sessions',
      value: securityStatus.activeSessions ?? 0,
      hint: 'Devices currently signed in on this account.',
    },
  ]

  return (
    <div className="grid gap-6">
      <section className="page-hero">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
          <div>
            <p className="mb-1 text-uppercase small text-cyan-200 letter-spacing-2">Overview</p>
            <h2 className="page-hero__title">Account dashboard</h2>
            <p className="page-hero__subtitle">A quick view of your profile, security, sessions, and recent account activity.</p>
          </div>
        </div>
      </section>

      {loading ? <Loader label="Loading dashboard..." /> : null}
      {error ? <p className="rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</p> : null}

      {loading ? (
        <Skeleton className="h-64 rounded-[2rem]" />
      ) : (
        <ProfileSummary
          profile={profile}
          securityStatus={securityStatus}
          activeSessions={securityStatus.activeSessions ?? 0}
        />
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-32 rounded-[1.75rem]" />)
          : metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="page-card">
          <div className="page-card__body">
            <h3 className="h4 mb-1 text-white">Recent activities</h3>
            <p className="text-slate-300 mb-0">The newest actions from the account audit trail.</p>
            <div className="mt-4 grid gap-3">
            {recentActivities.length ? (
              recentActivities.slice(0, 4).map((activity) => (
                <ActivityItem key={activity.id || activity._id} activity={activity} />
              ))
            ) : (
              <EmptyState
                title="No activity yet"
                description="Login, profile, security, and privacy actions will appear here once the account is used."
              />
            )}
            </div>
          </div>
        </div>

        <div className="page-card">
          <div className="page-card__body">
            <h3 className="h4 mb-1 text-white">Recent devices</h3>
            <p className="text-slate-300 mb-0">The latest signed-in devices and sessions.</p>
            <div className="mt-4 grid gap-3">
            {connectedDevices.length ? (
              connectedDevices.slice(0, 4).map((session) => (
                <SessionCard key={session.id || session._id} session={session} />
              ))
            ) : (
              <EmptyState
                title="No devices found"
                description="Device sessions will appear here after sign-in from a browser or mobile device."
              />
            )}
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="page-card">
          <div className="page-card__body">
            <h3 className="h4 mb-1 text-white">Profile snapshot</h3>
            <div className="mt-4 section-surface">
            <p className="small text-uppercase text-slate-400 mb-2">Name</p>
            <p className="mb-0 text-white">{profile.name || 'Not available'}</p>
            <p className="mt-3 small text-uppercase text-slate-400 mb-2">Email</p>
            <p className="mb-0 text-white text-break">{profile.email || 'Not available'}</p>
            <p className="mt-3 small text-uppercase text-slate-400 mb-2">Phone</p>
            <p className="mb-0 text-white">{profile.phone || 'Not available'}</p>
            </div>
          </div>
        </div>

        <div className="page-card">
          <div className="page-card__body">
            <h3 className="h4 mb-1 text-white">Connected accounts</h3>
            <p className="text-slate-300 mb-0">The accounts currently linked to this profile.</p>
            <div className="mt-4 grid gap-3">
            {connectedAccounts.length ? (
              connectedAccounts.slice(0, 3).map((account) => (
                <AccountCard key={account.id || account._id} account={account} />
              ))
            ) : (
              <EmptyState
                title="No connected accounts"
                description="Use the Connected Accounts page to link Facebook, Instagram, or WhatsApp."
              />
            )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
