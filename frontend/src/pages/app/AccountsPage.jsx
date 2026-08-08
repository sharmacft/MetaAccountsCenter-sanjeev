import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link2, Facebook, Instagram, MessageCircleMore } from 'lucide-react'
import { accountsService } from '../../services/accountsService'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Loader } from '../../components/ui/Loader'
import { EmptyState } from '../../components/ui/EmptyState'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Toast } from '../../components/ui/Toast'

const providers = [
  { key: 'facebook', label: 'Facebook', icon: Facebook, tone: 'info' },
  { key: 'instagram', label: 'Instagram', icon: Instagram, tone: 'warning' },
  { key: 'whatsapp', label: 'WhatsApp', icon: MessageCircleMore, tone: 'success' },
]

function ProviderCard({ provider, account, username, onUsernameChange, onConnect, onRemove }) {
  const connected = Boolean(account)
  const Icon = provider.icon

  return (
    <article className="page-card h-100">
      <div className="page-card__body d-grid gap-4">
        <div className="d-flex align-items-start justify-content-between gap-3">
          <div className="d-flex align-items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-3 bg-cyan-400/10 text-cyan-100 ring-1 ring-cyan-300/15">
              <Icon size={18} />
            </span>
            <div>
              <h3 className="h5 mb-1 text-white">{provider.label}</h3>
              <StatusBadge tone={connected ? 'success' : 'neutral'}>
                {connected ? 'Connected' : 'Not connected'}
              </StatusBadge>
            </div>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-3 bg-white/5 text-sm fw-semibold text-slate-200">
            {provider.label.slice(0, 1)}
          </span>
        </div>

        <div className="d-grid gap-3">
          <Input
            label="Username"
            placeholder={`Enter ${provider.label.toLowerCase()} username`}
            value={username}
            onChange={(event) => onUsernameChange(event.target.value)}
          />

          <div className="d-grid gap-3 rounded-4 border border-white/10 bg-slate-950/40 p-3 small text-slate-200">
            <div className="d-flex justify-content-between gap-3">
              <span className="text-slate-400">Username</span>
              <span className="text-end">{account?.accountName || 'Not available'}</span>
            </div>
            <div className="d-flex justify-content-between gap-3">
              <span className="text-slate-400">Connected date</span>
              <span className="text-end">
                {account?.connectedAt ? new Date(account.connectedAt).toLocaleString() : 'Not available'}
              </span>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-3">
            <Button type="button" onClick={onConnect} disabled={connected || !username.trim()}>
              <Link2 size={16} />
              {connected ? 'Connected' : 'Connect'}
            </Button>
            <Button type="button" variant="secondary" onClick={onRemove} disabled={!connected}>
              Remove
            </Button>
          </div>
        </div>
      </div>
    </article>
  )
}

export function AccountsPage() {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removeTarget, setRemoveTarget] = useState(null)
  const [usernameByProvider, setUsernameByProvider] = useState({
    facebook: '',
    instagram: '',
    whatsapp: '',
  })
  const [toast, setToast] = useState({ open: false, title: '', description: '' })

  const loadAccounts = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await accountsService.list()
      setAccounts(Array.isArray(data) ? data : data?.items || [])
    } catch (err) {
      setError(err?.message || 'Unable to load connected accounts.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadAccounts()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadAccounts])

  useEffect(() => {
    const handler = () => loadAccounts()
    window.addEventListener('mac:refresh', handler)
    return () => window.removeEventListener('mac:refresh', handler)
  }, [loadAccounts])

  const accountsByProvider = useMemo(() => {
    return providers.reduce((acc, provider) => {
      acc[provider.key] = accounts.find((account) => String(account.provider || '').toLowerCase() === provider.key) || null
      return acc
    }, {})
  }, [accounts])

  const handleConnect = async (providerKey) => {
    setError('')
    try {
      await accountsService.create({
        provider: providerKey,
        accountName: usernameByProvider[providerKey].trim(),
      })
      setUsernameByProvider((prev) => ({ ...prev, [providerKey]: '' }))
      setToast({
        open: true,
        title: 'Account connected',
        description: 'The connected account was saved through the backend API.',
      })
      await loadAccounts()
    } catch (err) {
      setError(err?.message || 'Unable to connect account.')
    }
  }

  const handleRemove = async () => {
    if (!removeTarget) return

    setError('')
    try {
      await accountsService.remove(removeTarget._id || removeTarget.id)
      setRemoveTarget(null)
      setToast({
        open: true,
        title: 'Account removed',
        description: 'The provider was disconnected successfully.',
      })
      await loadAccounts()
    } catch (err) {
      setError(err?.message || 'Unable to remove account.')
    }
  }

  return (
    <div className="grid gap-6">
      <section className="page-hero">
        <p className="mb-1 text-uppercase small text-cyan-200 letter-spacing-2">Connected accounts</p>
        <h2 className="page-hero__title">Link social providers</h2>
        <p className="page-hero__subtitle">Manage Facebook, Instagram, and WhatsApp connections from the backend.</p>
      </section>

      <section className="page-card">
        <div className="page-card__body">
          <div className="d-flex align-items-start justify-content-between gap-3">
            <p className="mb-0 text-slate-300">Choose a provider, enter a username, and connect it securely.</p>
            <StatusBadge tone="info">{accounts.length} linked</StatusBadge>
          </div>

          {loading ? <Loader label="Loading accounts..." /> : null}
          {error ? <div className="alert alert-danger mt-4 mb-0">{error}</div> : null}

          {!loading ? (
            <div className="mt-4 row g-4">
            {providers.map((provider) => (
              <div className="col-12 col-xl-4" key={provider.key}>
                <ProviderCard
                  provider={provider}
                  account={accountsByProvider[provider.key]}
                  username={usernameByProvider[provider.key]}
                  onUsernameChange={(value) =>
                    setUsernameByProvider((prev) => ({ ...prev, [provider.key]: value }))
                  }
                  onConnect={() => handleConnect(provider.key)}
                  onRemove={() => setRemoveTarget(accountsByProvider[provider.key])}
                />
              </div>
            ))}
            </div>
          ) : null}

          {!loading && !accounts.length ? (
            <div className="mt-4">
              <EmptyState
                title="No connected accounts yet"
                description="Use the cards above to connect Facebook, Instagram, or WhatsApp."
              />
            </div>
          ) : null}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        title="Remove connected account"
        description={`Remove ${removeTarget?.provider || 'this'} account from the backend?`}
        confirmLabel="Remove account"
        danger
        onConfirm={handleRemove}
        onClose={() => setRemoveTarget(null)}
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
