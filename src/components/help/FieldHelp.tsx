import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { CircleHelp } from 'lucide-react'
import { FIELD_HELP_GLOSSARY, type FieldHelpTerm } from '../../lib/fieldHelpGlossary'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { cn } from '../../lib/cn'

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function FieldHelp({
  term,
  className,
  label = 'Más información',
}: {
  term: FieldHelpTerm
  className?: string
  /** Texto accesible del botón (el título del término se añade). */
  label?: string
}) {
  const entry = FIELD_HELP_GLOSSARY[term]
  const panelId = useId()
  const reducedMotion = useReducedMotion()
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    if (!panel) return

    const focusables = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    )
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    first?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
        return
      }
      if (e.key !== 'Tab' || focusables.length === 0) return
      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault()
          last?.focus()
        }
      } else if (document.activeElement === last) {
        e.preventDefault()
        first?.focus()
      }
    }

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target
      if (
        panel.contains(t as Node) ||
        triggerRef.current?.contains(t as Node)
      ) {
        return
      }
      close()
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
    }
  }, [open, close])

  return (
    <span className={cn('relative inline-flex align-middle', className)}>
      <button
        ref={triggerRef}
        type="button"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-800 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
      >
        <CircleHelp className="h-4 w-4" aria-hidden />
        <span className="sr-only">
          {label}: {entry.title}
        </span>
      </button>
      {open ? (
        <div
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-labelledby={`${panelId}-title`}
          aria-modal="false"
          className={cn(
            'absolute left-1/2 top-full z-50 mt-2 w-[min(18rem,calc(100vw-2rem))] -translate-x-1/2 rounded-radius-md border border-slate-600 bg-slate-900 p-3 text-left shadow-lg',
            !reducedMotion && 'transition-opacity duration-150',
          )}
        >
          <p id={`${panelId}-title`} className="text-sm font-semibold text-slate-100">
            {entry.title}
          </p>
          <p className="mt-1.5 text-sm leading-snug text-slate-300">{entry.body}</p>
          <button
            type="button"
            className="mt-3 min-h-11 w-full rounded-radius-md border border-slate-600 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
            onClick={close}
          >
            Cerrar
          </button>
        </div>
      ) : null}
    </span>
  )
}