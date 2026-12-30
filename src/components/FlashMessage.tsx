import { AlertCircle, CheckCircle2, X } from 'lucide-react'
import { useEffect } from 'react'
import { cn } from '../lib/cn'

export type FlashTone = 'ok' | 'error'

export function FlashMessage({
  message,
  tone = 'ok',
  undoLabel,
  onUndo,
  onDismiss,
}: {
  message: string | null
  tone?: FlashTone
  undoLabel?: string
  onUndo?: () => void
  onDismiss: () => void
}) {
  useEffect(() => {
    if (!message) return
    const delay = onUndo ? 8000 : 3600
    const t = window.setTimeout(onDismiss, delay)
    return () => window.clearTimeout(t)
  }, [message, onDismiss, onUndo])

  if (!message) return null

  const error = tone === 'error'

  return (
    <div
      className={cn(
        'fixed left-4 right-4 z-[80] mx-auto flex max-w-lg items-center gap-3 rounded-radius-lg border px-4 py-3 shadow-xl',
        'top-[max(0.75rem,env(safe-area-inset-top))]',
        error ? 'border-danger/40 bg-surface-elevated' : 'border-accent/30 bg-surface-elevated',
      )}
      role={error ? 'alert' : 'status'}
      aria-live={error ? 'assertive' : 'polite'}
    >
      {error ? (
        <AlertCircle className="h-5 w-5 shrink-0 text-danger" aria-hidden />
      ) : (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" aria-hidden />
      )}
      <p className="flex-1 text-sm font-medium text-slate-100">{message}</p>
      {onUndo && undoLabel ? (
        <button
          type="button"
          className="shrink-0 rounded-radius-md px-3 py-2 text-sm font-semibold text-accent hover:bg-slate-800"
          onClick={() => {
            onUndo()
            onDismiss()
          }}
        >
          {undoLabel}
        </button>
      ) : null}
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-radius-md text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        onClick={onDismiss}
        aria-label="Cerrar aviso"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  )
}
