import { Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../context/useApp'
import type { Exercise, SessionExercise } from '../../lib/types'
import { muscleGroupLabel } from '../../lib/format'
import { formatVolume } from '../../lib/numbers'
import { formatSetPreview, lastWorkingSets } from '../../lib/stats'
import { bestEstimatedOneRmForSessionExercise, formatEstimatedOneRm } from '../../lib/strength'
import {
  formatLoadSuggestion,
  lastSessionRpeBefore,
  loadSuggestionFromSessionRpe,
} from '../../lib/trainingEngine'
import { Button, Card, IconButton } from '../ui'
import { SetRow, SetsHeader } from './SetRow'

export function ExerciseCard({
  sessionId,
  sessionExercise,
  exercise,
  onRemove,
  onAddSet,
  onUpdateSet,
  onDeleteSet,
  onSetComplete,
  prSetIds,
}: {
  sessionId: string
  sessionExercise: SessionExercise
  exercise: Exercise | undefined
  onRemove: () => void
  onAddSet: () => void
  onUpdateSet: (setId: string, patch: { reps?: number; kg?: number }) => void
  onDeleteSet: (setId: string) => void
  onSetComplete?: (setId: string, values: { reps: number; kg: number }) => void
  prSetIds?: ReadonlySet<string>
}) {
  const { data } = useApp()
  const name = exercise?.name ?? 'Ejercicio eliminado'
  const group = exercise ? muscleGroupLabel(exercise.muscleGroup) : '—'
  const volume = sessionExercise.sets.reduce((t, s) => t + s.reps * s.kg, 0)
  const previous = exercise && data ? lastWorkingSets(data.sessions, exercise.id, sessionId) : []
  const previousPreview = previous.length ? formatSetPreview(previous) : null
  const lastRpe =
    exercise && data
      ? lastSessionRpeBefore(data.sessions, exercise.id, sessionId)
      : undefined
  const loadHint = loadSuggestionFromSessionRpe(lastRpe)
  const e1rm = bestEstimatedOneRmForSessionExercise(sessionExercise)
  const mobility =
    sessionExercise.category === 'mobility' && sessionExercise.durationMinutes != null
      ? `${sessionExercise.durationMinutes} min movilidad`
      : null

  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-100">{name}</p>
          <p className="text-xs font-medium text-accent">{group}</p>
          <p className="mt-1 text-xs text-slate-500">
            {sessionExercise.sets.length} serie{sessionExercise.sets.length === 1 ? '' : 's'}
            {volume > 0 ? ` · ${formatVolume(volume)}` : ''}
            {e1rm != null && e1rm > 0 ? ` · ${formatEstimatedOneRm(e1rm)}` : ''}
            {mobility ? ` · ${mobility}` : ''}
          </p>
          {previousPreview ? (
            <p className="mt-1 text-xs text-slate-500">Última vez: {previousPreview}</p>
          ) : null}
          {loadHint && exercise ? (
            <p className="mt-1 text-xs text-accent/90">{formatLoadSuggestion(data?.userProfile, loadHint)}</p>
          ) : null}
        </div>
        <IconButton label={`Quitar ${name}`} variant="danger" onClick={onRemove}>
          <Trash2 className="h-5 w-5" />
        </IconButton>
      </div>

      {sessionExercise.sets.length === 0 ? (
        <p className="rounded-radius-md bg-slate-900/50 px-3 py-3 text-sm text-slate-400">
          Añade la primera serie: solo pedimos repeticiones y kilos.
        </p>
      ) : (
        <div className="space-y-2">
          <SetsHeader />
          {sessionExercise.sets.map((set, idx) => (
            <SetRow
              key={set.id}
              index={idx}
              set={set}
              onChange={(patch) => onUpdateSet(set.id, patch)}
              onDelete={() => onDeleteSet(set.id)}
              onSetComplete={(values) => onSetComplete?.(set.id, values)}
              isPr={prSetIds?.has(set.id)}
            />
          ))}
        </div>
      )}

      <Button variant="secondary" className="w-full" onClick={onAddSet}>
        <Plus className="h-4 w-4" />
        Otra serie
      </Button>
    </Card>
  )
}
