import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Exercise, SessionExercise } from '../../lib/types'
import { titleCaseEs } from '../../lib/format'
import { Button, ConfirmDialog } from '../ui'
import { SetRow, SetsHeader } from './SetRow'

interface Props {
  sessionExercise: SessionExercise
  exercise?: Exercise
  onRemove: () => void
  onAddSet: (reps: number, kg: number) => void
  onUpdateSet: (setId: string, patch: Partial<{ reps: number; kg: number }>) => void
  onDeleteSet: (setId: string) => void
}

export function ExerciseCard({
  sessionExercise,
  exercise,
  onRemove,
  onAddSet,
  onUpdateSet,
  onDeleteSet,
}: Props) {
  const [confirmRemove, setConfirmRemove] = useState(false)
  const se = sessionExercise

  return (
    <article className="space-y-3 rounded-2xl border border-slate-700/50 bg-surface-elevated/90 p-4 shadow-lg">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-100">{exercise?.name ?? 'Ejercicio eliminado'}</p>
          <p className="text-xs font-medium uppercase tracking-wide text-accent">
            {exercise ? titleCaseEs(exercise.muscleGroup) : '—'}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-800 hover:text-red-400"
          aria-label="Quitar ejercicio de la sesión"
          onClick={() => setConfirmRemove(true)}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <SetsHeader />
      {se.sets.map((set, idx) => (
        <SetRow
          key={set.id}
          index={idx}
          set={set}
          onChange={(patch) => onUpdateSet(set.id, patch)}
          onDelete={() => onDeleteSet(set.id)}
        />
      ))}

      <Button
        variant="secondary"
        className="w-full"
        onClick={() => {
          const last = se.sets[se.sets.length - 1]
          onAddSet(last?.reps ?? 10, last?.kg ?? 0)
        }}
      >
        <Plus className="h-4 w-4" />
        Serie
      </Button>

      <ConfirmDialog
        open={confirmRemove}
        title="Quitar ejercicio"
        message="¿Quitar este ejercicio de la sesión?"
        confirmLabel="Quitar"
        destructive
        onConfirm={onRemove}
        onCancel={() => setConfirmRemove(false)}
      />
    </article>
  )
}