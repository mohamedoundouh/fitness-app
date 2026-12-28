import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { Loader2, X } from 'lucide-react'
import { cn } from '../lib/cn'

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-radius-lg border border-slate-700/50 bg-surface-elevated/95 p-4 shadow-lg',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function Button({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  const variants = {
    primary: 'bg-accent text-slate-950 hover:bg-accent-dim active:scale-[0.98]',
    secondary: 'bg-surface-muted text-slate-100 hover:bg-slate-600',
    ghost: 'bg-transparent text-slate-300 hover:bg-slate-800',
    danger: 'bg-danger/20 text-red-300 hover:bg-danger/30',
  }
  return (
    <button
      type="button"
      className={cn(
        'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-radius-md px-4 py-2.5 font-medium transition disabled:opacity-50',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function IconButton({
  label,
  children,
  variant = 'ghost',
  className,
  onClick,
}: {
  label: string
  children?: ReactNode
  variant?: 'ghost' | 'danger'
  className?: string
  onClick: () => void
}) {
  const variants = {
    ghost: 'text-slate-400 hover:bg-slate-800 hover:text-slate-200',
    danger: 'text-slate-400 hover:bg-danger/10 hover:text-red-400',
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-radius-sm transition',
        variants[variant],
        className,
      )}
    >
      {children}
    </button>
  )
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'min-h-11 w-full rounded-radius-md border border-slate-600 bg-slate-900/80 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent',
        className,
      )}
      {...props}
    />
  )
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-400">
      {children}
    </label>
  )
}

export function EmptyState({ title, description, icon }: { title: string; description: string; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
      {icon ? <div className="text-slate-500">{icon}</div> : null}
      <p className="text-lg font-semibold text-slate-200">{title}</p>
      <p className="max-w-sm text-sm leading-relaxed text-slate-400">{description}</p>
    </div>
  )
}

export function ErrorState({ title, description, onRetry }: { title: string; description: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
      <p className="text-lg font-semibold text-red-300">{title}</p>
      <p className="max-w-sm text-sm text-slate-400">{description}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      ) : null}
    </div>
  )
}

export function LoadingScreen({ label = 'Cargando tus datos…' }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 text-slate-400">
      <Loader2 className="h-8 w-8 animate-spin text-accent" aria-hidden />
      <p className="text-sm">{label}</p>
    </div>
  )
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-lg font-semibold tracking-tight text-slate-100">{children}</h2>
}

export function FilterChip({
  children,
  active,
  onClick,
}: {
  children: ReactNode
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-medium transition',
        active ? 'bg-accent text-slate-950' : 'bg-slate-800 text-slate-400 hover:bg-slate-700',
      )}
    >
      {children}
    </button>
  )
}

export function Sheet({
  title,
  onClose,
  children,
  size = 'tall',
}: {
  title: string
  onClose: () => void
  children: ReactNode
  size?: 'tall' | 'auto'
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={cn(
          'flex w-full max-w-lg flex-col overflow-hidden border border-slate-700 bg-surface-elevated shadow-2xl sm:rounded-radius-lg',
          size === 'tall' ? 'max-h-[min(92dvh,720px)] rounded-t-radius-lg' : 'rounded-radius-lg',
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-700 bg-surface-elevated px-4 py-3">
          <h3 id="sheet-title" className="font-semibold text-slate-100">
            {title}
          </h3>
          <Button variant="ghost" className="h-11 w-11 px-0" onClick={onClose} aria-label="Cerrar">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-4">{children}</div>
      </div>
    </div>
  )
}