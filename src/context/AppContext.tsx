import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { loadAppData, saveAppData, newId } from '../lib/storage'
import type {
  AppData,
  Exercise,
  HealthLog,
  HealthProfile,
  SessionExercise,
  WorkoutSet,
} from '../lib/types'

interface AppContextValue {
  data: AppData | null
  ready: boolean
  flash: string | null
  showFlash: (message: string) => void
  clearFlash: () => void
  updateProfile: (patch: Partial<HealthProfile>) => void
  addMuscleGroup: (name: string) => void
  upsertExercise: (exercise: Omit<Exercise, 'id'> & { id?: string }) => void
  deleteExercise: (id: string) => void
  addSession: (date: string) => string
  deleteSession: (id: string) => void
  addExerciseToSession: (sessionId: string, exerciseId: string) => void
  removeSessionExercise: (sessionId: string, sessionExerciseId: string) => void
  addSet: (sessionId: string, sessionExerciseId: string, reps: number, kg: number) => void
  updateSet: (
    sessionId: string,
    sessionExerciseId: string,
    setId: string,
    patch: Partial<Pick<WorkoutSet, 'reps' | 'kg'>>,
  ) => void
  deleteSet: (sessionId: string, sessionExerciseId: string, setId: string) => void
  upsertHealthLog: (log: Omit<HealthLog, 'id'> & { id?: string }) => void
  deleteHealthLog: (id: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

function patchData(data: AppData, fn: (draft: AppData) => void): AppData {
  const next = structuredClone(data)
  fn(next)
  return next
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null)
  const [ready, setReady] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)

  const showFlash = useCallback((message: string) => setFlash(message), [])
  const clearFlash = useCallback(() => setFlash(null), [])

  useEffect(() => {
    let cancelled = false
    loadAppData().then((loaded) => {
      if (!cancelled) {
        setData(loaded)
        setReady(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!data || !ready) return
    const t = window.setTimeout(() => {
      void saveAppData(data)
    }, 300)
    return () => window.clearTimeout(t)
  }, [data, ready])

  const mutate = useCallback((fn: (draft: AppData) => void) => {
    setData((prev) => (prev ? patchData(prev, fn) : prev))
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      ready,
      flash,
      showFlash,
      clearFlash,
      updateProfile: (patch) =>
        mutate((d) => {
          d.profile = { ...d.profile, ...patch }
        }),
      addMuscleGroup: (name) => {
        const normalized = name.trim().toLowerCase()
        if (!normalized) return
        mutate((d) => {
          if (!d.muscleGroups.includes(normalized)) {
            d.muscleGroups.push(normalized)
          }
        })
      },
      upsertExercise: (exercise) =>
        mutate((d) => {
          if (exercise.id) {
            const idx = d.exercises.findIndex((e) => e.id === exercise.id)
            if (idx >= 0) {
              d.exercises[idx] = { id: exercise.id, name: exercise.name, muscleGroup: exercise.muscleGroup }
            }
          } else {
            d.exercises.push({
              id: newId(),
              name: exercise.name.trim(),
              muscleGroup: exercise.muscleGroup,
            })
          }
        }),
      deleteExercise: (id) =>
        mutate((d) => {
          d.exercises = d.exercises.filter((e) => e.id !== id)
        }),
      addSession: (date) => {
        const existing = data?.sessions.find((s) => s.date === date)
        if (existing) return existing.id
        const id = newId()
        mutate((d) => {
          if (!d.sessions.some((s) => s.date === date)) {
            d.sessions.unshift({ id, date, exercises: [] })
          }
        })
        return id
      },
      deleteSession: (id) =>
        mutate((d) => {
          d.sessions = d.sessions.filter((s) => s.id !== id)
        }),
      addExerciseToSession: (sessionId, exerciseId) =>
        mutate((d) => {
          const session = d.sessions.find((s) => s.id === sessionId)
          if (!session) return
          session.exercises.push({
            id: newId(),
            exerciseId,
            sets: [{ id: newId(), reps: 10, kg: 0 }],
          })
        }),
      removeSessionExercise: (sessionId, sessionExerciseId) =>
        mutate((d) => {
          const session = d.sessions.find((s) => s.id === sessionId)
          if (!session) return
          session.exercises = session.exercises.filter((e) => e.id !== sessionExerciseId)
        }),
      addSet: (sessionId, sessionExerciseId, reps, kg) =>
        mutate((d) => {
          const se = findSessionExercise(d, sessionId, sessionExerciseId)
          if (!se) return
          se.sets.push({ id: newId(), reps, kg })
        }),
      updateSet: (sessionId, sessionExerciseId, setId, patch) =>
        mutate((d) => {
          const se = findSessionExercise(d, sessionId, sessionExerciseId)
          const set = se?.sets.find((s) => s.id === setId)
          if (!set) return
          if (patch.reps != null) set.reps = patch.reps
          if (patch.kg != null) set.kg = patch.kg
        }),
      deleteSet: (sessionId, sessionExerciseId, setId) =>
        mutate((d) => {
          const se = findSessionExercise(d, sessionId, sessionExerciseId)
          if (!se) return
          se.sets = se.sets.filter((s) => s.id !== setId)
        }),
      upsertHealthLog: (log) =>
        mutate((d) => {
          if (log.id) {
            const idx = d.healthLogs.findIndex((l) => l.id === log.id)
            if (idx >= 0) {
              d.healthLogs[idx] = { ...d.healthLogs[idx], ...log, id: log.id }
              return
            }
          }
          const existingIdx = d.healthLogs.findIndex((l) => l.date === log.date)
          const entry: HealthLog = {
            id: log.id ?? (existingIdx >= 0 ? d.healthLogs[existingIdx]!.id : newId()),
            date: log.date,
            weightKg: log.weightKg,
            bodyFat: log.bodyFat,
            calories: log.calories,
            protein: log.protein,
            carbs: log.carbs,
            fat: log.fat,
          }
          if (existingIdx >= 0) {
            d.healthLogs[existingIdx] = { ...d.healthLogs[existingIdx], ...entry }
          } else {
            d.healthLogs.unshift(entry)
          }
        }),
      deleteHealthLog: (id) =>
        mutate((d) => {
          d.healthLogs = d.healthLogs.filter((l) => l.id !== id)
        }),
    }),
    [data, ready, flash, showFlash, clearFlash, mutate],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

function findSessionExercise(
  data: AppData,
  sessionId: string,
  sessionExerciseId: string,
): SessionExercise | undefined {
  const session = data.sessions.find((s) => s.id === sessionId)
  return session?.exercises.find((e) => e.id === sessionExerciseId)
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider')
  return ctx
}