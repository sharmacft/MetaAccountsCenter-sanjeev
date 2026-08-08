import { Button } from './Button'
import { StatusBadge } from './StatusBadge'

export function AccountCard({ account, onRemove }) {
  return (
    <article className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
      <div className="card-body p-4 d-grid gap-4">
        <div className="d-flex align-items-start justify-content-between gap-3">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <h3 className="h5 mb-0 text-white">{account.provider}</h3>
              <StatusBadge tone={account.isActive ? 'success' : 'neutral'}>
                {account.isActive ? 'Connected' : 'Inactive'}
              </StatusBadge>
            </div>
            <p className="mt-2 mb-0 text-slate-300">{account.accountName || account.username || account.email}</p>
            {account.connectedAt ? (
              <p className="mt-1 mb-0 small text-slate-400">Connected {new Date(account.connectedAt).toLocaleString()}</p>
            ) : null}
          </div>
          {onRemove ? (
            <Button type="button" variant="secondary" size="sm" onClick={onRemove}>
              Remove
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
