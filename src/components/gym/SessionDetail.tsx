import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { Exercise, GymSession } from '../../lib/types'
import { Button, EmptyState } from '../ui'
import { ConfirmDialog } from '../ConfirmDialog'
import { DeleteSessionButton } from './GymTab'
import { PickExerciseModal } from './PickExerciseModal'
import { ExerciseCard } from './ExerciseCard'
import { SessionToolbar } from './SessionToolbar'

interface Props {
  session: GymSession
  exercises: Exercise[]
  onBack: () => void
  onOpenCatalog: () => void
}

export function SessionDetail({ session, exercises, onBack, onOpenCatalog }: Props) {
  const { addExerciseToSession, removeSessionExercise, addSet, updateSet, deleteSet, showFlash } = useApp()
  const [pickOpen, setPickOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<string | null>(null)

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))

  return (
    <div className="space-y-4">
      <SessionToolbar session={session} onBack={onBack} />

      <Button className="w-full" onClick={() => setPickOpen(true)}>
        <Plus className="h-5 w-5" />
        Añadir ejercicio
      </Button>

      {session.exercises.length === 0 ? (
        <EmptyState
          title="Sesión vacía"
          description="Elige ejercicios del catálogo o crea uno nuevo. Cada ejercicio empieza con una serie lista para editar."
        />
      ) : (
        <div className="space-y-4">
          {session.exercises.map((se) => {
            const ex = exerciseMap.get(se.exerciseId)
            return (
              <ExerciseCard
                key={se.id}
                sessionExercise={se}
                exercise={ex}
                onRemove={() => setRemoveTarget(se.id)}
                onAddSet={() => {
                  const last = se.sets[se.sets.length - 1]
                  addSet(session.id, se.id, last?.reps ?? 10, last?.kg ?? 0)
                }}
                onUpdateSet={(setId, patch) => updateSet(session.id, se.id, setId, patch)}
                onDeleteSet={(setId) => deleteSet(session.id, se.id, setId)}
              />
            )
          })}
        </div>
      )}

      <Button variant="ghost" className="w-full text-sm" onClick={onOpenCatalog}>
        Gestionar catálogo de ejercicios
      </Button>

      <DeleteSessionButton sessionId={session.id} onDone={onBack} />

      {pickOpen && (
        <PickExerciseModal
          exercises={exercises}
          onClose={() => setPickOpen(false)}
          onPick={(exerciseId) => {
            addExerciseToSession(session.id, exerciseId)
            showFlash('Ejercicio añadido a la sesión')
            setPickOpen(false)
          }}
        />
      )}

      <ConfirmDialog
        open={removeTarget != null}
        title="Quitar ejercicio"
        message="¿Quitar este ejercicio de la sesión? Las series de hoy se perderán."
        confirmLabel="Quitar"
        destructive
        onConfirm={() => {
          if (removeTarget) removeSessionExercise(session.id, removeTarget)
        }}
        onCancel={() => setRemoveTarget(null)}
      />
    </div>
  )
}