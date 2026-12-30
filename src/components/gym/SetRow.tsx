import { useRef, type TouchEvent } from 'react'
import { Trash2 } from 'lucide-react'
import type { WorkoutSet } from '../../lib/types'
import { IconButton, NumericInput } from '../ui'

const SWIPE_DELETE_PX = 72

export function SetRow({
  index,
  set,
  onChange,
  onDelete,
  onSetComplete,
  isPr,
}: {
  index: number
  set: WorkoutSet
  onChange: (patch: Partial<Pick<WorkoutSet, 'reps' | 'kg'>>) => void
  onDelete: () => void
  onSetComplete?: (values: { reps: number; kg: number }) => void
  isPr?: boolean
}) {
  const startX = useRef<number | null>(null)
  const dragging = useRef(false)
  const onTouchStart = (e: TouchEvent) => {
    startX.current = e.touches[0]?.clientX ?? null
    dragging.current = true
  }

  const onTouchEnd = (e: TouchEvent) => {
    if (!dragging.current || startX.current == null) return
    const endX = e.changedTouches[0]?.clientX ?? startX.current
    const delta = startX.current - endX
    startX.current = null
    dragging.current = false
    if (delta >= SWIPE_DELETE_PX) onDelete()
  }

  const maybeComplete = (reps: number | undefined, kg: number | undefined) => {
    const r = reps ?? set.reps
    const k = kg ?? set.kg
    if (r > 0) onSetComplete?.({ reps: r, kg: k })
  }

  return (
    <div
      className="touch-pan-y"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="grid grid-cols-[1.75rem_1fr_1fr_2.75rem] items-center gap-2 rounded-radius-md">
        <span className="relative text-center text-sm font-semibold tabular-nums text-slate-500">
          {index + 1}
          {isPr ? (
            <span
              className="absolute -right-1 -top-2 rounded-radius-sm bg-accent/20 px-1 text-[9px] font-bold uppercase tracking-wide text-accent"
              title="Récord personal"
            >
              PR
            </span>
          ) : null}
        </span>
        <NumericInput
          id={`reps-${set.id}`}
          aria-label={`Repeticiones serie ${index + 1}`}
          mode="numeric"
          min={0}
          value={set.reps}
          onValueChange={(n) => onChange({ reps: n ?? 0 })}
          onCommit={(reps) => maybeComplete(reps, set.kg)}
          className="px-2 text-center text-lg font-semibold tabular-nums"
        />
        <NumericInput
          id={`kg-${set.id}`}
          aria-label={`Peso en kg serie ${index + 1}`}
          mode="decimal"
          min={0}
          value={set.kg}
          onValueChange={(n) => onChange({ kg: n ?? 0 })}
          onCommit={(kg) => maybeComplete(set.reps, kg)}
          className="px-2 text-center text-lg font-semibold tabular-nums"
        />
        <IconButton label={`Eliminar serie ${index + 1}`} variant="danger" onClick={onDelete}>
          <Trash2 className="h-4 w-4" />
        </IconButton>
      </div>
      <p className="sr-only">Desliza a la izquierda para eliminar esta serie.</p>
    </div>
  )
}

export function SetsHeader() {
  return (
    <div className="grid grid-cols-[1.75rem_1fr_1fr_2.75rem] gap-2 px-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
      <span className="text-center">#</span>
      <span className="text-center">Reps</span>
      <span className="text-center">Kg</span>
      <span />
    </div>
  )
}