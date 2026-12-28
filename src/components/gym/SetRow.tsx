import { Trash2 } from 'lucide-react'
import type { WorkoutSet } from '../../lib/types'
import { Input, Label } from '../ui'

interface Props {
  index: number
  set: WorkoutSet
  onChange: (patch: Partial<Pick<WorkoutSet, 'reps' | 'kg'>>) => void
  onDelete: () => void
}

export function SetRow({ index, set, onChange, onDelete }: Props) {
  return (
    <div className="grid grid-cols-[1.5rem_1fr_1fr_auto] items-center gap-2">
      <span className="text-center text-sm text-slate-500">{index + 1}</span>
      <div className="rounded-xl bg-slate-900/50 p-2">
        <Label htmlFor={`reps-${set.id}`}>Reps</Label>
        <Input
          id={`reps-${set.id}`}
          type="number"
          min={0}
          inputMode="numeric"
          value={set.reps}
          onChange={(e) => onChange({ reps: Number(e.target.value) || 0 })}
        />
      </div>
      <div className="rounded-xl bg-slate-900/50 p-2">
        <Label htmlFor={`kg-${set.id}`}>Kg</Label>
        <Input
          id={`kg-${set.id}`}
          type="number"
          min={0}
          step={0.5}
          inputMode="decimal"
          value={set.kg}
          onChange={(e) => onChange({ kg: Number(e.target.value) || 0 })}
        />
      </div>
      <button
        type="button"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-800 hover:text-red-400"
        onClick={onDelete}
        aria-label="Eliminar serie"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  )
}

export function SetsHeader() {
  return (
    <div className="grid grid-cols-[1.5rem_1fr_1fr_auto] gap-2 px-1 text-xs font-medium uppercase text-slate-500">
      <span>#</span>
      <span>Reps</span>
      <span>Kg</span>
      <span className="sr-only">Acciones</span>
    </div>
  )
}