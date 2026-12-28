import { Trash2 } from 'lucide-react'
import type { WorkoutSet } from '../../lib/types'
import { IconButton, Input, Label } from '../ui'

export function SetRow({
  index,
  set,
  onChange,
  onDelete,
}: {
  index: number
  set: WorkoutSet
  onChange: (patch: Partial<Pick<WorkoutSet, "reps" | "kg">>) => void
  onDelete: () => void
}) {
  return (
    <div className="grid grid-cols-[2rem_1fr_1fr_auto] items-center gap-2">
      <span className="text-center text-sm font-medium text-slate-500">{index + 1}</span>
      <div className="rounded-radius-md bg-slate-900/60 p-2">
        <Label htmlFor={`reps-${set.id}`}>Reps</Label>
        <Input
          id={`reps-${set.id}`}
          type="number"
          min={0}
          inputMode="numeric"
          value={set.reps}
          onChange={(e) => onChange({ reps: Math.max(0, Number(e.target.value) || 0) })}
        />
      </div>
      <div className="rounded-radius-md bg-slate-900/60 p-2">
        <Label htmlFor={`kg-${set.id}`}>Kg</Label>
        <Input
          id={`kg-${set.id}`}
          type="number"
          min={0}
          step={0.5}
          inputMode="decimal"
          value={set.kg}
          onChange={(e) => onChange({ kg: Math.max(0, Number(e.target.value) || 0) })}
        />
      </div>
      <IconButton label="Eliminar serie" variant="danger" onClick={onDelete}>
        <Trash2 className="h-4 w-4" />
      </IconButton>
    </div>
  )
}

export function SetsHeader() {
  return (
    <div className="grid grid-cols-[2rem_1fr_1fr_auto] gap-2 px-1 text-xs font-semibold tracking-wide text-slate-500">
      <span>#</span>
      <span>Reps</span>
      <span>Kg</span>
      <span />
    </div>
  )
}
