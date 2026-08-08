import { cn } from '../../lib/cn'

export function Select({ label, error, className, children, ...props }) {
  return (
    <label className="grid gap-2">
      {label ? <span className="text-sm font-medium text-slate-200">{label}</span> : null}
      <select
        className={cn(
          'app-select form-select form-select-lg',
          error && 'border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/10',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <span className="text-sm text-rose-300">{error}</span> : null}
    </label>
  )
}
