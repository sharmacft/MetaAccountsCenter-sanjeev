import { Menu, RefreshCw } from 'lucide-react'
import { Button } from '../ui/Button'
import { StatusBadge } from '../ui/StatusBadge'

export function Header({ title, subtitle, onMenuClick, onRefresh, loading, currentUser }) {
  return (
    <header className="app-header">
      <div className="d-flex align-items-center gap-3">
        <Button type="button" variant="ghost" size="sm" className="d-lg-none" onClick={onMenuClick} aria-label="Open navigation">
          <Menu size={18} />
        </Button>
        <div>
          <h2 className="app-header__title">{title}</h2>
          <p className="app-header__subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        {currentUser?.name ? <StatusBadge tone="info">{currentUser.name}</StatusBadge> : null}
        <Button type="button" variant="secondary" size="sm" onClick={onRefresh} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          <span className="d-none d-sm-inline">Refresh</span>
        </Button>
      </div>
    </header>
  )
}
