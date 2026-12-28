import { useState } from 'react'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { Exercise, GymSession } from '../../lib/types'
import { formatDisplayDate } from '../../lib/stats'
import { Button, Card, EmptyState, Input, Label } from '../ui'
import { DeleteSessionButton } from './GymTab'
import { PickExerciseModal } from './PickExerciseModal'

interface Props {
  session: GymSession
  exercises: Exercise[]
  onBack: () => void
  onOpenCatalog: () => void
}

export function SessionDetail({ session, exercises, onBack, onOpenCatalog }: Props) {
  const { addExerciseToSession, removeSessionExercise, addSet, updateSet, deleteSet } = useApp()
  const [pickOpen, setPickOpen] = useState(false)

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]))

  return (
    <div className="space-y-4 pb-8">
      <button type="button" onClick={onBack} className="flex items-center gap-2 text-sm text-accent">
        <ArrowLeft className="h-4 w-4" />
        Volver
      </button>

      <div>
        <h2 className="text-xl font-bold capitalize text-white">{formatDisplayDate(session.date)}</h2>
        <p className="text-sm text-slate-400">Añade ejercicios y registra cada serie.</p>
      </div>

      <Button className="w-full" onClick={() => setPickOpen(true)}>
        <Plus className="h-5 w-5" />
        Añadir ejercicio
      </Button>

      {session.exercises.length === 0 ? (
        <EmptyState
          title="Sesión vacía"
          description="Elige ejercicios del catálogo o crea uno nuevo desde el catálogo."
        />
      ) : (
        <div className="space-y-4">
          {session.exercises.map((se) => {
            const ex = exerciseMap.get(se.exerciseId)
            return (
              <Card key={se.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-100">{ex?.name ?? 'Ejercicio eliminado'}</p>
                    <p className="text-xs uppercase tracking-wide text-accent">{ex?.muscleGroup ?? '—'}</p>
                  </div>
                  <button
                    type="button"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-red-400"
                    onClick={() => {
                      if (confirm('¿Quitar este ejercicio de la sesión?')) {
                        removeSessionExercise(session.id, se.id)
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <SetsHeader />
                {se.sets.map((set, idx) => (
                  <div key={set.id} className="grid grid-cols-[1.5rem_1fr_1fr_auto] items-center gap-2">
                    <span className="text-center text-sm text-slate-500">{idx + 1}</span>
                    <div className="rounded-xl bg-slate-900/50 p-2">
                      <Label htmlFor={`reps-${set.id}`}>Reps</Label>
                      <Input
                        id={`reps-${set.id}`}
                        type="number"
                        min={0}
                        inputMode="numeric"
                        value={set.reps}
                        onChange={(e) =>
                          updateSet(session.id, se.id, set.id, { reps: Number(e.target.value) || 0 })
                        }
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
                        onChange={(e) =>
                          updateSet(session.id, se.id, set.id, { kg: Number(e.target.value) || 0 })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className="rounded-lg p-2 text-slate-500 hover:text-red-400"
                      onClick={() => deleteSet(session.id, se.id, set.id)}
                      aria-label="Eliminar serie"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}

                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    const last = se.sets[se.sets.length - 1]
                    addSet(session.id, se.id, last?.reps ?? 10, last?.kg ?? 0)
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Serie
                </Button>
              </Card>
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
            setPickOpen(false)
          }}
        />
      )}
    </div>
  )
}

function SetsHeader() {
  return (
    <div className="grid grid-cols-[1.5rem_1fr_1fr_auto] gap-2 px-1 text-xs font-medium uppercase text-slate-500">
      <span>#</span>
      <span>Reps</span>
      <span>Kg</span>
      <span />
    </div>
  )
}