import { formatDate } from '../helpers/formatDate.js'

export function PanelHeader({ title, subtitle }) {
  return (
    <div className="panel-header">
      <div>
        <h3>{title}</h3>
        <p>{subtitle}</p>
      </div>
    </div>
  )
}

export function MetricCard({ label, value, hint }) {
  return (
    <div className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{hint}</small>
    </div>
  )
}

export function StatusList({ items }) {
  return (
    <div className="status-list">
      {items.map((item) => (
        <div key={item.label} className="status-row">
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  )
}

export function ActivityList({ activities }) {
  if (!activities.length) {
    return <EmptyState title="No activity yet" text="Your account actions will appear here once you start using the dashboard." />
  }

  return (
    <div className="activity-list">
      {activities.slice(0, 5).map((item) => (
        <div key={item.id} className="activity-item">
          <div>
            <strong>{item.description}</strong>
            <span>{item.actionType}</span>
          </div>
          <small>{formatDate(item.createdAt)}</small>
        </div>
      ))}
    </div>
  )
}

export function ActivityTable({ activities }) {
  if (!activities.length) {
    return <EmptyState title="No activity history" text="Security changes, profile edits, and logins will appear here." />
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date & Time</th>
            <th>Action</th>
            <th>Device</th>
            <th>Browser</th>
            <th>IP Address</th>
          </tr>
        </thead>
        <tbody>
          {activities.map((activity) => (
            <tr key={activity.id}>
              <td>{formatDate(activity.createdAt)}</td>
              <td>{activity.actionType}</td>
              <td>{activity.deviceName}</td>
              <td>{activity.browser}</td>
              <td>{activity.ipAddress}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function ItemCard({ title, meta, actionLabel, onAction }) {
  return (
    <div className="item-card">
      <div>
        <strong>{title}</strong>
        <span>{meta}</span>
      </div>
      <button type="button" className="secondary-btn" onClick={onAction}>
        {actionLabel}
      </button>
    </div>
  )
}

export function DeviceCard({ session, onRemove }) {
  return (
    <div className="device-card">
      <div>
        <strong>{session.deviceName}</strong>
        <span>
          {session.browser} - {session.os}
        </span>
        <small>
          IP {session.ipAddress} - Last active {formatDate(session.lastActiveAt)}
        </small>
      </div>
      <button type="button" className="secondary-btn" onClick={onRemove}>
        Remove
      </button>
    </div>
  )
}

export function SettingRow({ label, value, options, onChange }) {
  return (
    <label className="setting-row">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}

export function ToggleRow({ label, checked, onChange }) {
  return (
    <button type="button" className="toggle-row" onClick={() => onChange(!checked)}>
      <span>{label}</span>
      <strong>{checked ? 'On' : 'Off'}</strong>
    </button>
  )
}

export function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  )
}

export function MiniFeature({ title, text }) {
  return (
    <div className="mini-feature">
      <strong>{title}</strong>
      <span>{text}</span>
    </div>
  )
}

export function Alert({ tone, message }) {
  return <div className={tone === 'error' ? 'alert error' : 'alert notice'}>{message}</div>
}

export function LoadingState() {
  return (
    <div className="loading-state">
      <div className="skeleton hero-skeleton" />
      <div className="loading-grid">
        <div className="skeleton card-skeleton" />
        <div className="skeleton card-skeleton" />
        <div className="skeleton card-skeleton" />
      </div>
    </div>
  )
}

export function EmptyState({ title, text }) {
  return (
    <div className="empty-state">
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  )
}
