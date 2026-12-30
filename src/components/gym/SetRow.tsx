import { Trash2 } from 'lucide-react'
import type { WorkoutSet } from '../../lib/types'
import { IconButton, NumericInput } from '../ui'

export function SetRow({
  index,
  set,
  onChange,
  onDelete,
}: {
  index: number
  set: WorkoutSet
  onChange: (patch: Partial<Pick<WorkoutSet, 'reps' | 'kg'>>) => void
  onDelete: () => void
}) {
  return (
    <div className="grid grid-cols-[1.75rem_1fr_1fr_2.75rem] items-center gap-2">
      <span className="text-center text-sm font-semibold tabular-nums text-slate-500">{index + 1}</span>
      <NumericInput
        id={`reps-${set.id}`}
        aria-label={`Repeticiones serie ${index + 1}`}
        mode="numeric"
        min={0}
        value={set.reps}
        onValueChange={(n) => onChange({ reps: n ?? 0 })}
        className="px-2 text-center text-lg font-semibold tabular-nums"
      />
      <NumericInput
        id={`kg-${set.id}`}
        aria-label={`Peso en kg serie ${index + 1}`}
        mode="decimal"
        min={0}
        value={set.kg}
        onValueChange={(n) => onChange({ kg: n ?? 0 })}
        className="px-2 text-center text-lg font-semibold tabular-nums"
      />
      <IconButton label={`Eliminar serie ${index + 1}`} variant="danger" onClick={onDelete}>
        <Trash2 className="h-4 w-4" />
      </IconButton>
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
