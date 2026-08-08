import { cn } from '../../lib/cn'

const variants = {
  primary: 'bg-cyan-400 text-slate-950 hover:bg-cyan-300 shadow-lg shadow-cyan-500/20',
  secondary: 'bg-white/10 text-slate-100 hover:bg-white/15 border border-white/10',
  ghost: 'bg-transparent text-slate-100 hover:bg-white/8 border border-white/10',
  danger: 'bg-rose-500 text-white hover:bg-rose-400',
}

const sizes = {
  sm: 'px-3 py-2 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
}

export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  ...props
}) {
  return (
    <Component
      className={cn(
        'app-button btn',
        variant === 'secondary' ? 'btn-outline-light' : variant === 'danger' ? 'btn-danger' : 'btn-info',
        'inline-flex items-center justify-center gap-2 fw-semibold disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={Component === 'button' ? disabled : undefined}
      {...props}
    />
  )
}
