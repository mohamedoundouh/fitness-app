import { CheckCircle2, X } from "lucide-react"
import { useEffect } from "react"
import { cn } from "../lib/cn"

export function FlashMessage({
  message,
  onDismiss,
}: {
  message: string | null
  onDismiss: () => void
}) {
  useEffect(() => {
    if (!message) return
    const t = window.setTimeout(onDismiss, 3200)
    return () => window.clearTimeout(t)
  }, [message, onDismiss])

  if (!message) return null

  return (
    <div
      className={cn(
        "fixed left-4 right-4 z-[60] mx-auto flex max-w-lg items-center gap-3 rounded-radius-lg border border-accent/30 bg-surface-elevated px-4 py-3 shadow-xl",
        "top-[max(0.75rem,env(safe-area-inset-top))]",
      )}
      role="status"
    >
      <CheckCircle2 className="h-5 w-5 shrink-0 text-accent" aria-hidden />
      <p className="flex-1 text-sm font-medium text-slate-100">{message}</p>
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
