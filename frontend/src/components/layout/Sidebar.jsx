import { NavLink } from 'react-router-dom'
import { LayoutDashboard, UserRound, Link2, ShieldCheck, Eye, Clock3, Smartphone, LogOut } from 'lucide-react'
import { cn } from '../../lib/cn'
import { Button } from '../ui/Button'

const items = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/profile', label: 'Personal Details', icon: UserRound },
  { to: '/accounts', label: 'Connected Accounts', icon: Link2 },
  { to: '/security', label: 'Password & Security', icon: ShieldCheck },
  { to: '/privacy', label: 'Privacy', icon: Eye },
  { to: '/activity', label: 'Activity History', icon: Clock3 },
  { to: '/devices', label: 'Devices', icon: Smartphone },
]

export function Sidebar({ user, onLogout, onNavigate, mobile = false }) {
  return (
    <aside className={cn('app-sidebar', mobile && 'app-sidebar--mobile')}>
      <div className="d-flex align-items-center gap-3">
        <div className="app-sidebar__mark">
          M
        </div>
        <div>
          <h1 className="app-sidebar__title">Meta Accounts Center</h1>
          <p className="app-sidebar__subtitle">Secure account workspace</p>
        </div>
      </div>

      <div className="app-sidebar__user">
        <p className="app-sidebar__eyebrow">Signed in as</p>
        <p className="app-sidebar__user-name">{user?.name || 'Loading user'}</p>
        <p className="app-sidebar__user-email">{user?.email || 'Fetching profile...'}</p>
      </div>

      <nav className="app-sidebar__nav">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'app-sidebar__link',
                isActive && 'app-sidebar__link--active',
              )
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto">
        <Button type="button" variant="secondary" className="w-100" onClick={onLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </Button>
      </div>
    </aside>
  )
}
