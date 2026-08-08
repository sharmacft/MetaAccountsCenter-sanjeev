import { StatusBadge } from './StatusBadge'

export function ActivityItem({ activity }) {
  return (
    <article className="card border-0 shadow-sm rounded-4 overflow-hidden">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap align-items-center gap-3">
          <h3 className="h6 mb-0 text-white">{activity.actionType || 'Activity'}</h3>
          <StatusBadge tone="info">
            {activity.createdAt ? new Date(activity.createdAt).toLocaleString() : 'Not available'}
          </StatusBadge>
        </div>
        <p className="mt-3 mb-0 text-sm text-slate-300">{activity.description || 'No description provided.'}</p>
        <div className="row g-2 mt-3 small text-slate-400">
          <div className="col-md-4">Device: {activity.deviceName || 'Not available'}</div>
          <div className="col-md-4">Browser: {activity.browser || 'Not available'}</div>
          <div className="col-md-4">IP: {activity.ipAddress || 'Not available'}</div>
        </div>
      </div>
    </article>
  )
}
