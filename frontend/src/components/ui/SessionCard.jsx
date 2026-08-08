import { Laptop, Smartphone } from 'lucide-react'
import { Button } from './Button'
import { StatusBadge } from './StatusBadge'

export function SessionCard({ session, onRemove, actionLabel = 'Logout' }) {
  const active = session.isActive ?? true
  const currentDevice = session.isCurrentDevice ?? session.currentDevice
  const isMobileDevice = String(session.deviceName || '').toLowerCase().includes('mobile')
    || String(session.deviceName || '').toLowerCase().includes('phone')
    || String(session.deviceName || '').toLowerCase().includes('android')
    || String(session.deviceName || '').toLowerCase().includes('iphone')

  return (
    <article className="card border-0 shadow-sm rounded-4 overflow-hidden">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-3">
          <div className="d-grid gap-3">
            <div className="d-flex align-items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-100 ring-1 ring-cyan-300/15">
                {isMobileDevice ? <Smartphone size={18} /> : <Laptop size={18} />}
              </span>
              <div className="d-grid gap-1">
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <h3 className="h5 mb-0 text-white">{session.deviceName || 'Unknown device'}</h3>
                  <StatusBadge tone={active ? 'success' : 'neutral'}>{active ? 'Active' : 'Logged out'}</StatusBadge>
                  {currentDevice ? <StatusBadge tone="info">Current device</StatusBadge> : null}
                </div>
                <p className="mb-0 text-slate-300">Browser: {session.browser || 'Not available'}</p>
                <p className="mb-0 text-slate-300">OS: {session.os || session.operatingSystem || 'Not available'}</p>
                <p className="mb-0 text-slate-300">IP: {session.ipAddress || 'Not available'}</p>
                <p className="mb-0 small text-slate-400">
                  Login time: {session.loginAt ? new Date(session.loginAt).toLocaleString() : 'Not available'}
                </p>
                <p className="mb-0 small text-slate-400">
                  Last active: {session.lastActiveAt ? new Date(session.lastActiveAt).toLocaleString() : 'Not available'}
                </p>
              </div>
            </div>
          </div>
          {onRemove ? (
            <Button type="button" variant="secondary" size="sm" onClick={onRemove}>
              {actionLabel}
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
