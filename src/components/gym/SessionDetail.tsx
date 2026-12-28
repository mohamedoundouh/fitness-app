import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { Exercise, GymSession } from '../../lib/types'
import { formatDisplayDate } from '../../lib/stats'
import { ConfirmDialog, EmptyState } from '../ui'
import { ExerciseCard } from './ExerciseCard'
import { PickExerciseModal } from './PickExerciseModal'
import { SessionToolbar } from './SessionToolbar'

interface Props {
  session: GymSession
  exercises: Exercise[]
  onBack: () => void
  onOpenCatalog: () => void
}

export function SessionDetail({ session, exercises, onBack, onOpenCatalog }: Props) {
  const { addExerciseToSession, removeSessionExercise, addSet, updateSet, deleteSet, deleteSession } =
    useApp()
  const [pickOpen, setPickOpen] = useState(false)
  const [confirmDeleteSession, setConfirmDeleteSession] = useState(false)

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))

  const handleDeleteSession = () => {
    deleteSession(session.id)
    onBack()
  }

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="flex min-h-11 items-center gap-2 text-sm text-accent">
        <ArrowLeft className="h-4 w-4" />
        Volver
      </button>

      <div>
        <h2 className="text-xl font-bold capitalize text-white">{formatDisplayDate(session.date)}</h2>
        <p className="text-sm text-slate-400">Añade ejercicios y registra cada serie.</p>
      </div>

      <SessionToolbar
        session={session}
        onAddExercise={() => setPickOpen(true)}
        onOpenCatalog={onOpenCatalog}
        onDeleteSession={() => setConfirmDeleteSession(true)}
      />

      {session.exercises.length === 0 ? (
        <EmptyState
          title="Sesión vacía"
          description="Elige ejercicios del catálogo o crea uno nuevo."
          actionLabel="Añadir ejercicio"
          onAction={() => setPickOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {session.exercises.map((se) => (
            <ExerciseCard
              key={se.id}
              sessionExercise={se}
              exercise={exerciseMap.get(se.exerciseId)}
              onRemove={() => removeSessionExercise(session.id, se.id)}
              onAddSet={(reps, kg) => addSet(session.id, se.id, reps, kg)}
              onUpdateSet={(setId, patch) => updateSet(session.id, se.id, setId, patch)}
              onDeleteSet={(setId) => deleteSet(session.id, se.id, setId)}
            />
          ))}
        </div>
      )}

      {pickOpen ? (
        <PickExerciseModal
          exercises={exercises}
          onClose={() => setPickOpen(false)}
          onPick={(exerciseId) => {
            addExerciseToSession(session.id, exerciseId)
            setPickOpen(false)
          }}
        />
      ) : null}

      <ConfirmDialog
        open={confirmDeleteSession}
        title="Eliminar sesión"
        message="¿Eliminar este día de entreno y todos sus datos?"
        confirmLabel="Eliminar"
        destructive
        onConfirm={handleDeleteSession}
        onCancel={() => setConfirmDeleteSession(false)}
      />
    </div>
  )
}