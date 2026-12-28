import { Plus, Trash2 } from "lucide-react"
import type { Exercise, SessionExercise } from "../../lib/types"
import { muscleGroupLabel } from "../../lib/format"
import { Button, Card, IconButton } from "../ui"
import { SetRow, SetsHeader } from "./SetRow"

export function ExerciseCard({
  sessionExercise,
  exercise,
  onRemove,
  onAddSet,
  onUpdateSet,
  onDeleteSet,
}: {
  sessionExercise: SessionExercise
  exercise: Exercise | undefined
  onRemove: () => void
  onAddSet: () => void
  onUpdateSet: (setId: string, patch: { reps?: number; kg?: number }) => void
  onDeleteSet: (setId: string) => void
}) {
  const name = exercise?.name ?? "Ejercicio eliminado"
  const group = exercise ? muscleGroupLabel(exercise.muscleGroup) : "—"

  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-100">{name}</p>
          <p className="text-xs font-medium text-accent">{group}</p>
        </div>
        <IconButton label="Quitar ejercicio" onClick={onRemove}>
          <Trash2 className="h-5 w-5" />
        </IconButton>
      </div>

      <SetsHeader />
      {sessionExercise.sets.map((set, idx) => (
        <SetRow
          key={set.id}
          index={idx}
          set={set}
          onChange={(patch) => onUpdateSet(set.id, patch)}
          onDelete={() => onDeleteSet(set.id)}
        />
      ))}

      <Button variant="secondary" className="w-full" onClick={onAddSet}>
        <Plus className="h-4 w-4" />
        Añadir serie
      </Button>
    </Card>
  )
}
