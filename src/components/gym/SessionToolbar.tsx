import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, MoreVertical, Plus } from 'lucide-react'
import { rpeLabel } from '../../lib/checkin'
import { FieldHelp } from '../help/FieldHelp'
import { formatDisplayDate, volumeForSession } from '../../lib/stats'
import { formatVolume } from '../../lib/numbers'
import { sessionActivityHint, sessionBestEstimatedOneRm } from '../../lib/sessionSummary'
import { formatEstimatedOneRm } from '../../lib/strength'
import { cn } from '../../lib/cn'
import type { GymSession } from '../../lib/types'
import { Button, IconButton } from '../ui'
import { RestTimerBar } from './RestTimerBar'

export function SessionToolbar({
  session,
  compactTitle,
  onBack,
  onAddExercise,
  onOpenCatalog,
  onDelete,
  restEndsAtMs,
  onSkipRest,
}: {
  session: GymSession
  compactTitle?: boolean
  onBack: () => void
  onAddExercise: () => void
  onOpenCatalog: () => void
  onDelete?: () => void
  restEndsAtMs?: number | null
  onSkipRest?: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const exerciseCount = session.exercises.length
  const setCount = session.exercises.reduce((n, e) => n + e.sets.length, 0)
  const volume = volumeForSession(session)
  const bestE1rm = sessionBestEstimatedOneRm(session)
  const activity = sessionActivityHint(session)

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <div className="sticky top-[calc(3.25rem+env(safe-area-inset-top))] z-20 -mx-4 space-y-3 border-b border-slate-800/80 bg-surface/95 px-4 py-3 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" className="h-11 w-fit px-2 text-accent" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
          Historial
        </Button>
        <div className="relative" ref={menuRef}>
          <IconButton label="Más acciones de la sesión" onClick={() => setMenuOpen((v) => !v)}>
            <MoreVertical className="h-5 w-5" />
          </IconButton>
          {menuOpen ? (
            <div
              className="absolute right-0 z-30 mt-1 w-56 overflow-hidden rounded-radius-md border border-slate-700 bg-surface-elevated shadow-xl"
              role="menu"
            >
              <button
                type="button"
                role="menuitem"
                className="flex min-h-11 w-full items-center px-4 text-left text-sm text-slate-200 hover:bg-slate-800"
                onClick={() => {
                  setMenuOpen(false)
                  onOpenCatalog()
                }}
              >
                Gestionar catálogo
              </button>
              {onDelete ? (
                <button
                  type="button"
                  role="menuitem"
                  className="flex min-h-11 w-full items-center px-4 text-left text-sm text-red-300 hover:bg-danger/10"
                  onClick={() => {
                    setMenuOpen(false)
                    onDelete()
                  }}
                >
                  Eliminar sesión
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
      <div>
        {compactTitle ? null : (
          <h2 className="text-xl font-bold capitalize text-white">{formatDisplayDate(session.date)}</h2>
        )}
        <p className={cn('text-sm text-slate-400', compactTitle ? '' : 'mt-1')}>
          {exerciseCount} ejercicio{exerciseCount === 1 ? '' : 's'} · {setCount} serie{setCount === 1 ? '' : 's'}
          {volume > 0 ? ` · ${formatVolume(volume)}` : ''}
          {bestE1rm != null ? ` · ${formatEstimatedOneRm(bestE1rm)}` : ''}
          {activity ? ` · ${activity}` : ''}
          {session.rpe != null ? ` · ${rpeLabel(session.rpe)}` : ''}
          {bestE1rm != null ? (
            <FieldHelp term="oneRm" className="ml-0.5 inline-flex align-middle" label="Ayuda e1RM" />
          ) : null}
        </p>
      </div>
      {restEndsAtMs != null && onSkipRest ? (
        <RestTimerBar endsAtMs={restEndsAtMs} onSkip={onSkipRest} />
      ) : null}
      <Button className="w-full" onClick={onAddExercise}>
        <Plus className="h-5 w-5" />
        Añadir ejercicio
      </Button>
    </div>
  )
}
