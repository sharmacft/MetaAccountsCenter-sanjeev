import { cn } from '../../lib/cn'

export function Input({ label, error, className, ...props }) {
  return (
    <label className="grid gap-2">
      {label ? <span className="text-sm font-medium text-slate-200">{label}</span> : null}
      <input
        className={cn(
          'app-input form-control form-control-lg',
          error && 'border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/10',
          className,
        )}
        {...props}
      />
      {error ? <span className="text-sm text-rose-300">{error}</span> : null}
    </label>
  )
}
