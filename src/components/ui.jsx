import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'

export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-400/30 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500'

export const labelClass =
  'mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-600'

export const monoClass = 'font-mono text-[13px] tracking-tight'

export function Field({ label, hint, error, htmlFor, children, className = '' }) {
  return (
    <div className={className}>
      {label ? (
        <label className={labelClass} htmlFor={htmlFor}>
          {label}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}

const BUTTON_VARIANTS = {
  terracotta:
    'bg-terracotta text-white hover:bg-terracotta-dark focus-visible:ring-terracotta/40',
  morado:
    'bg-morado text-white hover:bg-morado-dark focus-visible:ring-morado/40',
  azul: 'bg-azul text-white hover:bg-azul-dark focus-visible:ring-azul/40',
  dark: 'bg-ink text-white hover:bg-slate-800 focus-visible:ring-slate-500/40',
  outline:
    'border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50 focus-visible:ring-slate-400/40',
  ghost:
    'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-400/40',
  danger:
    'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus-visible:ring-red-400/40',
}

export function Button({
  variant = 'dark',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none ${BUTTON_VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Card({ title, subtitle, icon, accent = 'dark', children, className = '' }) {
  const accentBar = {
    terracotta: 'bg-terracotta',
    morado: 'bg-morado',
    azul: 'bg-azul',
    dark: 'bg-ink',
    green: 'bg-emerald-600',
  }[accent]

  return (
    <section
      className={`relative overflow-hidden rounded-2xl border border-line bg-white shadow-sm ${className}`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 ${accentBar}`} />
      {title ? (
        <header className="flex items-start gap-3 border-b border-slate-100 px-5 py-4">
          {icon ? (
            <span className="mt-0.5 text-slate-500">{icon}</span>
          ) : null}
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-800">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
            ) : null}
          </div>
        </header>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  )
}

const TONES = {
  info: {
    wrap: 'border-azul/25 bg-azul/8 text-azul-dark',
    icon: <Info className="h-4 w-4 shrink-0" />,
  },
  success: {
    wrap: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: <CheckCircle2 className="h-4 w-4 shrink-0" />,
  },
  warning: {
    wrap: 'border-amber-200 bg-amber-50 text-amber-800',
    icon: <AlertTriangle className="h-4 w-4 shrink-0" />,
  },
  error: {
    wrap: 'border-red-200 bg-red-50 text-red-700',
    icon: <XCircle className="h-4 w-4 shrink-0" />,
  },
}

export function Alert({ tone = 'info', children, className = '' }) {
  const config = TONES[tone] ?? TONES.info
  return (
    <div
      className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${config.wrap} ${className}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {config.icon}
      <div className="leading-snug">{children}</div>
    </div>
  )
}

export function Badge({ children, tone = 'slate', className = '' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-600',
    green: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-700',
    amber: 'bg-amber-100 text-amber-800',
    blue: 'bg-azul/10 text-azul-dark',
    purple: 'bg-morado/10 text-morado-dark',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${tones[tone] ?? tones.slate} ${className}`}
    >
      {children}
    </span>
  )
}

export function EmptyState({ children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10 text-center text-sm text-slate-500">
      {children}
    </div>
  )
}
