import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react'
import { motion } from 'framer-motion'
import { Loader2, X } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { parseLocaleNumber, roundTo } from '../lib/numbers'

export function Card({
  children,
  className,
  id,
}: {
  children: ReactNode
  className?: string
  id?: string
}) {
  return (
    <div
      id={id}
      className={cn(
        'rounded-radius-lg border border-slate-700/50 bg-surface-elevated/95 p-4 shadow-lg shadow-black/20 backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function ModuleHeader({
  title,
  subtitle,
  className,
}: {
  title: string
  subtitle?: string
  className?: string
}) {
  return (
    <div className={cn('mb-2 flex items-end justify-between gap-2 px-0.5', className)}>
      <div>
        <h2 className="text-base font-semibold tracking-tight text-slate-100">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p> : null}
      </div>
    </div>
  )
}

export function QuickLinkCard({
  title,
  hint,
  icon,
  accent,
  onClick,
}: {
  title: string
  hint: string
  icon: ReactNode
  accent?: ReactNode
  onClick: () => void
}) {
  const reduced = useReducedMotion()
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className={cn(
        'relative flex min-h-[5.5rem] flex-col items-start justify-between overflow-hidden rounded-radius-lg border border-slate-700/60 bg-gradient-to-br from-slate-800/80 to-slate-900/90 p-3 text-left shadow-md shadow-black/15 backdrop-blur-sm',
        'transition hover:border-accent/35 hover:shadow-accent/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
      )}
      whileTap={reduced ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 480, damping: 28 }}
    >
      {accent ? <div className="pointer-events-none absolute bottom-1 right-1 opacity-80">{accent}</div> : null}
      <span className="inline-flex rounded-radius-sm bg-accent/15 p-2 text-accent">{icon}</span>
      <span>
        <span className="block text-sm font-semibold text-slate-100">{title}</span>
        <span className="text-xs text-slate-500">{hint}</span>
      </span>
    </motion.button>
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
    secondary: 'border border-slate-500 bg-slate-800 text-slate-50 hover:bg-slate-700',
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
  disabled,
}: {
  label: string
  children?: ReactNode
  variant?: 'ghost' | 'danger'
  className?: string
  onClick: () => void
  disabled?: boolean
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
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex h-11 w-11 shrink-0 items-center justify-center rounded-radius-sm transition disabled:opacity-40',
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

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'min-h-11 w-full rounded-radius-md border border-slate-600 bg-slate-900/80 px-3 text-slate-100 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

export function NumericInput({
  id,
  value,
  onValueChange,
  mode = 'decimal',
  min,
  max,
  decimals = 2,
  placeholder,
  disabled,
  className,
  'aria-label': ariaLabel,
  onCommit,
}: {
  id?: string
  value: number | undefined
  onValueChange: (n: number | undefined) => void
  mode?: 'numeric' | 'decimal'
  min?: number
  max?: number
  decimals?: number
  placeholder?: string
  disabled?: boolean
  className?: string
  'aria-label'?: string
  onCommit?: (committed: number | undefined) => void
}) {
  const [draft, setDraft] = useState(value == null ? '' : String(value).replace('.', ','))
  const focused = useRef(false)

  useEffect(() => {
    if (!focused.current || value == null) {
      setDraft(value == null ? '' : String(value).replace('.', ','))
    }
  }, [value])

  const commit = (raw: string): number | undefined => {
    const parsed = parseLocaleNumber(raw)
    if (parsed == null) {
      onValueChange(undefined)
      return undefined
    }
    let next = mode === 'numeric' ? Math.round(parsed) : roundTo(parsed, decimals)
    if (min != null) next = Math.max(min, next)
    if (max != null) next = Math.min(max, next)
    onValueChange(next)
    setDraft(String(next).replace('.', ','))
    return next
  }

  return (
    <Input
      id={id}
      type="text"
      inputMode={mode === 'numeric' ? 'numeric' : 'decimal'}
      enterKeyHint="done"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      disabled={disabled}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={className}
      value={draft}
      onFocus={() => {
        focused.current = true
      }}
      onChange={(e) => {
        const raw = e.target.value
        if (raw !== '' && !/^-?\d*[.,]?\d*$/.test(raw)) return
        setDraft(raw)
        const parsed = parseLocaleNumber(raw)
        if (parsed == null) {
          if (raw.trim() === '') onValueChange(undefined)
          return
        }
        onValueChange(parsed)
      }}
      onBlur={() => {
        focused.current = false
        const committed = commit(draft)
        onCommit?.(committed)
      }}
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

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-radius-lg border border-dashed border-slate-700/80 bg-slate-900/30 px-6 py-12 text-center backdrop-blur-sm">
      {icon ? <div className="text-slate-500">{icon}</div> : null}
      <p className="text-balance-display text-lg font-semibold text-slate-200">{title}</p>
      <p className="max-w-sm text-sm leading-relaxed text-slate-400">{description}</p>
      {action ? <div className="mt-2 w-full max-w-xs">{action}</div> : null}
    </div>
  )
}

export function ErrorState({ title, description, onRetry }: { title: string; description: string; onRetry?: () => void }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 py-10 text-center" role="alert">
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
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 text-slate-400" role="status" aria-live="polite">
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
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-4 text-sm font-medium transition',
        active
          ? 'bg-accent text-slate-950'
          : 'border border-slate-600 bg-transparent text-slate-200 hover:border-slate-500',
      )}
    >
      {children}
    </button>
  )
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function Sheet({
  title,
  onClose,
  children,
  size = 'tall',
  layer = 50,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  size?: 'tall' | 'auto'
  layer?: number
}) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const startY = useRef<number | null>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const panel = panelRef.current
    const first = panel?.querySelector<HTMLElement>(FOCUSABLE)
    first?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab' || !panel) return
      const nodes = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null)
      if (nodes.length === 0) return
      const firstNode = nodes[0]!
      const lastNode = nodes[nodes.length - 1]!
      if (e.shiftKey && document.activeElement === firstNode) {
        e.preventDefault()
        lastNode.focus()
      } else if (!e.shiftKey && document.activeElement === lastNode) {
        e.preventDefault()
        firstNode.focus()
      }
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
      previouslyFocused?.focus()
    }
  }, [onClose])

  return (
    <motion.div
      className="fixed inset-0 flex items-end justify-center bg-black/65 p-0 sm:items-center sm:p-4"
      style={{ zIndex: layer }}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        ref={panelRef}
        initial={reduced ? false : { y: 48, opacity: 0.98 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          'flex w-full max-w-lg flex-col overflow-hidden border border-slate-700 bg-surface-elevated shadow-2xl sm:rounded-radius-lg',
          size === 'tall' ? 'max-h-[min(92dvh,720px)] min-h-[60dvh] rounded-t-radius-lg' : 'rounded-radius-lg',
        )}
      >
        <div
          className="flex justify-center pt-2 sm:hidden"
          onTouchStart={(e) => {
            startY.current = e.touches[0]?.clientY ?? null
          }}
          onTouchEnd={(e) => {
            const start = startY.current
            const end = e.changedTouches[0]?.clientY
            startY.current = null
            if (start != null && end != null && end - start > 72) onClose()
          }}
        >
          <span className="h-1.5 w-12 rounded-full bg-slate-600" aria-hidden />
        </div>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-700 bg-surface-elevated px-4 py-3">
          <h3 id={titleId} className="font-semibold text-slate-100">
            {title}
          </h3>
          <Button variant="ghost" className="h-11 w-11 px-0" onClick={onClose} aria-label="Cerrar">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </motion.div>
    </motion.div>
  )
}
