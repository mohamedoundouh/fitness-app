import { useState } from 'react'
import { useApp } from '../../context/useApp'
import type { Exercise, GymSession } from '../../lib/types'
import { Button, EmptyState } from '../ui'
import { ConfirmDialog } from '../ConfirmDialog'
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
  const { addExerciseToSession, removeSessionExercise, addSet, updateSet, deleteSet, deleteSession, showFlash } =
    useApp()
  const [pickOpen, setPickOpen] = useState(false)
  const [removeTarget, setRemoveTarget] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))
  const isEmpty = session.exercises.length === 0

  return (
    <div className="space-y-4">
      <SessionToolbar
        session={session}
        onBack={onBack}
        onAddExercise={() => setPickOpen(true)}
        onOpenCatalog={onOpenCatalog}
        onDelete={isEmpty ? undefined : () => setDeleteOpen(true)}
      />

      {isEmpty ? (
        <EmptyState
          title="Sesión vacía"
          description="Elige un ejercicio. Solo anotaremos repeticiones y kilos por serie; si ya lo hiciste, copiamos la última vez."
          action={
            <Button className="w-full" onClick={() => setPickOpen(true)}>
              Añadir el primer ejercicio
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {session.exercises.map((se) => {
            const ex = exerciseMap.get(se.exerciseId)
            return (
              <ExerciseCard
                key={se.id}
                sessionId={session.id}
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

      <ConfirmDialog
        open={deleteOpen}
        title="Eliminar sesión"
        message="¿Eliminar este día de entreno? No se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          deleteSession(session.id)
          showFlash('Sesión eliminada')
          onBack()
        }}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  )
}
