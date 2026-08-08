import { useEffect } from 'react'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { cn } from '../../lib/cn'

export function Toast({ open, tone = 'success', title, description, onClose }) {
  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => {
      onClose?.()
    }, 3200)

    return () => window.clearTimeout(timer)
  }, [open, onClose])

  if (!open) return null

  const isSuccess = tone === 'success'

  return (
    <div className="fixed bottom-4 right-4 z-[60] w-[calc(100vw-2rem)] max-w-sm">
      <div
        className={cn(
          'rounded-3xl border p-4 shadow-2xl backdrop-blur-xl',
          isSuccess
            ? 'border-emerald-400/20 bg-emerald-400/10 text-emerald-50'
            : 'border-rose-400/20 bg-rose-400/10 text-rose-50',
        )}
      >
        <div className="flex items-start gap-3">
          {isSuccess ? <CheckCircle2 className="mt-0.5 shrink-0" size={18} /> : <AlertCircle className="mt-0.5 shrink-0" size={18} />}
          <div className="min-w-0">
            <p className="font-semibold">{title}</p>
            {description ? <p className="mt-1 text-sm leading-6 opacity-90">{description}</p> : null}
          </div>
        </div>
      </div>
    </div>
  )
}
