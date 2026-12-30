import { useCallback, useMemo, useState } from 'react'
import { useApp } from '../../context/useApp'
import { sessionAdvice, type AdviceItem } from '../../lib/advice'
import { vibrateOnSetComplete } from '../../lib/haptics'
import { detectSetPersonalRecord, filterCatalogForProfile } from '../../lib/trainingEngine'
import type { Exercise, GymSession, WorkoutSet } from '../../lib/types'
import { AdviceList } from '../advice/AdviceCard'
import { Button, EmptyState } from '../ui'
import { ConfirmDialog } from '../ConfirmDialog'
import { PickExerciseModal } from './PickExerciseModal'
import { ExerciseCard } from './ExerciseCard'
import { SessionFeel } from './SessionFeel'
import { SessionToolbar } from './SessionToolbar'
import { SessionBlocksSection } from './SessionBlocksSection'
import { QuickSessionTemplates } from './QuickSessionTemplates'

const DEFAULT_REST_SEC = 90

interface Props {
  session: GymSession
  exercises: Exercise[]
  onBack: () => void
  onOpenCatalog: () => void
  initialPickGroup?: string
  compactHeader?: boolean
}

export function SessionDetail({ session, exercises, onBack, onOpenCatalog, initialPickGroup, compactHeader }: Props) {
  const {
    data,
    addExerciseToSession,
    removeSessionExercise,
    addSet,
    updateSet,
    deleteSet,
    restoreSet,
    deleteSession,
    updateSessionRpe,
    showFlash,
    showFlashUndo,
  } = useApp()
  const [pickOpen, setPickOpen] = useState(Boolean(initialPickGroup))
  const [pickGroup, setPickGroup] = useState<string | undefined>(initialPickGroup)
  const [removeTarget, setRemoveTarget] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [restEndsAtMs, setRestEndsAtMs] = useState<number | null>(null)
  const [prSetIds, setPrSetIds] = useState<Set<string>>(() => new Set())

  const startRest = useCallback(() => {
    setRestEndsAtMs(Date.now() + DEFAULT_REST_SEC * 1000)
  }, [])

  const onSetLogged = useCallback(
    (sessionExerciseId: string, setId: string, values: { reps: number; kg: number }) => {
      vibrateOnSetComplete()
      startRest()
      const se = session.exercises.find((e) => e.id === sessionExerciseId)
      if (!se || !data) return
      const pr = detectSetPersonalRecord(values, data.sessions, se.exerciseId, session.id)
      if (pr.isPr) {
        setPrSetIds((prev) => new Set(prev).add(setId))
        showFlash(pr.kind === 'e1rm' ? '¡Nuevo PR estimado (e1RM)!' : '¡Nuevo récord en la serie!')
      }
    },
    [data, session.exercises, session.id, showFlash, startRest],
  )

  const handleDeleteSet = useCallback(
    (sessionExerciseId: string, setId: string, snapshot: { set: WorkoutSet; index: number }) => {
      deleteSet(session.id, sessionExerciseId, setId)
      showFlashUndo('Serie eliminada', () => {
        restoreSet(session.id, sessionExerciseId, snapshot.set, snapshot.index)
      })
    },
    [deleteSet, restoreSet, session.id, showFlashUndo],
  )

  const checkIn = data?.checkIns?.find((c) => c.date === session.date)
  const advice = useMemo(
    () =>
      sessionAdvice(session, exercises, checkIn, data?.userProfile, data?.routinePrefs),
    [session, exercises, checkIn, data?.userProfile, data?.routinePrefs],
  )

  const openPicker = (group?: string) => {
    setPickGroup(group)
    setPickOpen(true)
  }

  const onAdviceAction = (item: AdviceItem) => {
    if (item.action?.type === 'add-exercise') openPicker(item.action.group)
  }

  const pickableExercises = useMemo(
    () => filterCatalogForProfile(exercises, data?.userProfile),
    [exercises, data?.userProfile],
  )
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))
  const isEmpty = session.exercises.length === 0

  return (
    <div className="space-y-4">
      <SessionToolbar
        session={session}
        compactTitle={compactHeader}
        onBack={onBack}
        onAddExercise={() => openPicker()}
        onOpenCatalog={onOpenCatalog}
        onDelete={isEmpty ? undefined : () => setDeleteOpen(true)}
        restEndsAtMs={restEndsAtMs}
        onSkipRest={() => setRestEndsAtMs(null)}
      />

      <QuickSessionTemplates sessionId={session.id} />
      <SessionBlocksSection session={session} />

      {isEmpty ? (
        <EmptyState
          title="Sesión vacía"
          description="Elige un ejercicio. Solo anotaremos repeticiones y kilos por serie; si ya lo hiciste, copiamos la última vez."
          action={
            <Button className="w-full" onClick={() => openPicker()}>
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
                prSetIds={prSetIds}
                onDeleteSet={(setId) => {
                  const index = se.sets.findIndex((s) => s.id === setId)
                  const removed = se.sets[index]
                  if (index < 0 || !removed) return
                  handleDeleteSet(se.id, setId, { set: removed, index })
                }}
                onSetComplete={(setId, values) => onSetLogged(se.id, setId, values)}
              />
            )
          })}
        </div>
      )}

      {!isEmpty ? <SessionFeel rpe={session.rpe} onChange={(rpe) => updateSessionRpe(session.id, rpe)} /> : null}

      <AdviceList items={advice} onAction={onAdviceAction} />

      {pickOpen && (
        <PickExerciseModal
          exercises={pickableExercises}
          preferredGroup={pickGroup}
          onClose={() => {
            setPickOpen(false)
            setPickGroup(undefined)
          }}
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