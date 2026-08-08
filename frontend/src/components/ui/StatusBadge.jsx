import { cn } from '../../lib/cn'

const tones = {
  success: 'bg-emerald-400/15 text-emerald-200 ring-emerald-400/25',
  warning: 'bg-amber-400/15 text-amber-200 ring-amber-400/25',
  danger: 'bg-rose-400/15 text-rose-200 ring-rose-400/25',
  neutral: 'bg-white/10 text-slate-200 ring-white/10',
  info: 'bg-cyan-400/15 text-cyan-100 ring-cyan-400/25',
}

export function StatusBadge({ children, tone = 'neutral', className }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1', tones[tone], className)}>
      {children}
    </span>
  )
}
