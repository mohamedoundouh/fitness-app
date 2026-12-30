import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { loadAppData, saveAppData, newId } from '../lib/storage'
import type { FlashTone } from '../components/FlashMessage'
import { hasCheckInValues } from '../lib/checkin'
import {
  defaultRoutinePrefs,
  defaultSetsForGoal,
  pickExercisesForDay,
} from '../lib/routineEngine'
import { buildQuickSessionPrefill } from '../lib/sessionTemplates'
import type {
  AppData,
  DailyCheckIn,
  HealthLog,
  QuickMeal,
  QuickSessionTemplateId,
  SessionBlock,
  SessionExercise,
  UserProfile,
} from '../lib/types'
import { lastWorkingSets } from '../lib/stats'
import { AppContext, type AppContextValue, type FlashState } from './app-context'

export type { AppContextValue, FlashState }

function patchData(data: AppData, fn: (draft: AppData) => void): AppData {
  const next = structuredClone(data)
  fn(next)
  return next
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData | null>(null)
  const [ready, setReady] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [flash, setFlash] = useState<FlashState | null>(null)
  const [loadNonce, setLoadNonce] = useState(0)

  const showFlash = useCallback((message: string, tone: FlashTone = 'ok') => {
    setFlash({ message, tone })
  }, [])
  const showFlashUndo = useCallback((message: string, onUndo: () => void) => {
    setFlash({ message, tone: 'ok', undoLabel: 'Deshacer', onUndo })
  }, [])
  const clearFlash = useCallback(() => setFlash(null), [])
  const retryLoad = useCallback(() => {
    setReady(false)
    setLoadError(null)
    setLoadNonce((n) => n + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    loadAppData()
      .then((loaded) => {
        if (!cancelled) {
          setData(loaded)
          setLoadError(null)
          setReady(true)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('No se han podido leer los datos locales. Comprueba el almacenamiento del navegador.')
          setReady(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [loadNonce])

  useEffect(() => {
    if (!data || !ready || loadError) return
    const t = window.setTimeout(() => {
      void saveAppData(data).catch(() => {
        showFlash('No se han podido guardar los cambios en este dispositivo', 'error')
      })
    }, 300)
    return () => window.clearTimeout(t)
  }, [data, ready, loadError, showFlash])

  const mutate = useCallback((fn: (draft: AppData) => void) => {
    setData((prev) => (prev ? patchData(prev, fn) : prev))
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      data,
      ready,
      loadError,
      retryLoad,
      flash,
      showFlash,
      showFlashUndo,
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
          const name = exercise.name.trim()
          if (exercise.id) {
            const idx = d.exercises.findIndex((e) => e.id === exercise.id)
            if (idx >= 0) {
              d.exercises[idx] = { id: exercise.id, name, muscleGroup: exercise.muscleGroup }
            }
          } else {
            d.exercises.push({
              id: newId(),
              name,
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
          const previous = lastWorkingSets(d.sessions, exerciseId, sessionId)
          const sets =
            previous.length > 0
              ? previous.map((s) => ({ id: newId(), reps: s.reps, kg: s.kg }))
              : [{ id: newId(), reps: 10, kg: 0 }]
          session.exercises.push({
            id: newId(),
            exerciseId,
            sets,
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
          if (patch.reps != null) set.reps = Math.max(0, patch.reps)
          if (patch.kg != null) set.kg = Math.max(0, patch.kg)
        }),
      deleteSet: (sessionId, sessionExerciseId, setId) =>
        mutate((d) => {
          const se = findSessionExercise(d, sessionId, sessionExerciseId)
          if (!se) return
          se.sets = se.sets.filter((s) => s.id !== setId)
        }),
      restoreSet: (sessionId, sessionExerciseId, set, index) =>
        mutate((d) => {
          const se = findSessionExercise(d, sessionId, sessionExerciseId)
          if (!se) return
          if (se.sets.some((s) => s.id === set.id)) return
          const at = Math.min(Math.max(0, index), se.sets.length)
          se.sets.splice(at, 0, { ...set })
        }),
      upsertHealthLog: (log) =>
        mutate((d) => {
          if (log.id) {
            const idx = d.healthLogs.findIndex((l) => l.id === log.id)
            if (idx >= 0) {
              const clash = d.healthLogs.find((l) => l.date === log.date && l.id !== log.id)
              if (clash) {
                d.healthLogs = d.healthLogs.filter((l) => l.id !== clash.id)
              }
              const nextIdx = d.healthLogs.findIndex((l) => l.id === log.id)
              if (nextIdx >= 0) {
                d.healthLogs[nextIdx] = { ...d.healthLogs[nextIdx], ...log, id: log.id }
                return
              }
            }
          }
          const existingIdx = d.healthLogs.findIndex((l) => l.date === log.date)
          const previous = existingIdx >= 0 ? d.healthLogs[existingIdx] : undefined
          const entry: HealthLog = {
            id: log.id ?? (existingIdx >= 0 ? d.healthLogs[existingIdx]!.id : newId()),
            date: log.date,
            weightKg: log.weightKg,
            bodyFat: log.bodyFat,
            calories: log.calories,
            protein: log.protein,
            carbs: log.carbs,
            fat: log.fat,
            restingHeartRateBpm: log.restingHeartRateBpm ?? previous?.restingHeartRateBpm,
            hrvMs: log.hrvMs ?? previous?.hrvMs,
            quickMeals: log.quickMeals ?? previous?.quickMeals,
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
      patchCheckIn: (date, patch) =>
        mutate((d) => {
          if (!d.checkIns) d.checkIns = []
          const idx = d.checkIns.findIndex((c) => c.date === date)
          const base: DailyCheckIn =
            idx >= 0 ? { ...d.checkIns[idx]! } : { id: newId(), date }
          const merged: DailyCheckIn = { ...base, ...patch, id: base.id, date }
          if (!hasCheckInValues(merged)) {
            if (idx >= 0) d.checkIns.splice(idx, 1)
            return
          }
          if (idx >= 0) d.checkIns[idx] = merged
          else d.checkIns.unshift(merged)
        }),
      deleteCheckIn: (id) =>
        mutate((d) => {
          d.checkIns = d.checkIns.filter((c) => c.id !== id)
        }),
      updateSessionRpe: (sessionId, rpe) =>
        mutate((d) => {
          const session = d.sessions.find((s) => s.id === sessionId)
          if (!session) return
          if (rpe == null) {
            delete session.rpe
          } else {
            session.rpe = rpe
          }
        }),
      addSessionBlock: (sessionId, block) =>
        mutate((d) => {
          const session = d.sessions.find((s) => s.id === sessionId)
          if (!session) return
          if (!session.blocks) session.blocks = []
          session.blocks.push({ ...block, id: newId() } as SessionBlock)
        }),
      updateSessionBlock: (sessionId, blockId, patch) =>
        mutate((d) => {
          const session = d.sessions.find((s) => s.id === sessionId)
          const block = session?.blocks?.find((b) => b.id === blockId)
          if (!block) return
          Object.assign(block, patch)
        }),
      removeSessionBlock: (sessionId, blockId) =>
        mutate((d) => {
          const session = d.sessions.find((s) => s.id === sessionId)
          if (!session?.blocks) return
          session.blocks = session.blocks.filter((b) => b.id !== blockId)
          if (session.blocks.length === 0) delete session.blocks
        }),
      applyQuickSessionTemplate: (sessionId, templateId) =>
        mutate((d) => {
          const session = d.sessions.find((s) => s.id === sessionId)
          if (!session) return
          const prefill = buildQuickSessionPrefill(templateId, d.exercises, newId)
          const present = new Set(session.exercises.map((e) => e.exerciseId))
          for (const row of prefill.exercises) {
            if (present.has(row.exerciseId)) continue
            session.exercises.push(row)
          }
          if (!session.blocks) session.blocks = []
          const existingIds = new Set(session.blocks.map((b) => b.id))
          for (const block of prefill.blocks) {
            if (existingIds.has(block.id)) continue
            session.blocks.push(block)
          }
          session.quickTemplateId = prefill.templateId as QuickSessionTemplateId
        }),
      updateUserProfile: (patch) =>
        mutate((d) => {
          if (!d.userProfile) return
          d.userProfile = { ...d.userProfile, ...patch }
          if (patch.goal && d.routinePrefs) {
            const prefs = defaultRoutinePrefs(d.userProfile)
            d.routinePrefs = { ...prefs, activeWeekdays: d.routinePrefs.activeWeekdays }
          }
        }),
      completeOnboarding: (payload) =>
        mutate((d) => {
          const profile: UserProfile = {
            displayName: payload.displayName.trim(),
            goal: payload.goal,
            experience: payload.experience ?? 'beginner',
            daysPerWeek: payload.daysPerWeek,
            avoidPatterns: payload.avoidPatterns,
            preferredSplit: 'auto',
            onboardingComplete: true,
            pinSalt: payload.pinSalt,
            pinHash: payload.pinHash,
            createdAt: new Date().toISOString(),
          }
          d.userProfile = profile
          d.routinePrefs = defaultRoutinePrefs(profile)
        }),
      updateRoutinePrefs: (prefs) =>
        mutate((d) => {
          d.routinePrefs = prefs
        }),
      startRoutineDay: (date, day) => {
        const existing = data?.sessions.find((s) => s.date === date)
        const sessionId = existing?.id ?? newId()
        const goal = data?.userProfile?.goal ?? 'hipertrofia'
        const templateSets = defaultSetsForGoal(goal)
        mutate((d) => {
          let session = d.sessions.find((s) => s.date === date)
          if (!session) {
            session = { id: sessionId, date, exercises: [] }
            d.sessions.unshift(session)
          }
          const picks = pickExercisesForDay(day, d.exercises, d.userProfile)
          const present = new Set(session.exercises.map((e) => e.exerciseId))
          for (const ex of picks) {
            if (present.has(ex.id)) continue
            const previous = lastWorkingSets(d.sessions, ex.id, session.id)
            const sets =
              previous.length > 0
                ? previous.map((s) => ({ id: newId(), reps: s.reps, kg: s.kg }))
                : Array.from({ length: templateSets.setCount }, () => ({
                    id: newId(),
                    reps: templateSets.reps,
                    kg: templateSets.kg,
                  }))
            session.exercises.push({
              id: newId(),
              exerciseId: ex.id,
              sets,
            })
          }
        })
        showFlash('Sesión preparada con ejercicios sugeridos')
        return sessionId
      },
      replaceAppData: (next) => {
        setData(next)
        void saveAppData(next).catch(() => {
          showFlash('No se han podido guardar los datos importados', 'error')
        })
      },
      addQuickMeal: (date, meal) =>
        mutate((d) => {
          const idx = d.healthLogs.findIndex((l) => l.date === date)
          const entry: QuickMeal = {
            id: meal.id ?? newId(),
            name: meal.name.trim().slice(0, 80),
            calories: Math.max(0, Math.min(5000, meal.calories)),
            protein: meal.protein != null ? Math.max(0, meal.protein) : undefined,
            carbs: meal.carbs != null ? Math.max(0, meal.carbs) : undefined,
            fat: meal.fat != null ? Math.max(0, meal.fat) : undefined,
            ...(meal.approximate === true ? { approximate: true } : {}),
          }
          if (!entry.name) return
          if (idx >= 0) {
            const log = d.healthLogs[idx]!
            log.quickMeals = [...(log.quickMeals ?? []), entry]
          } else {
            d.healthLogs.unshift({
              id: newId(),
              date,
              quickMeals: [entry],
            })
          }
        }),
      removeQuickMeal: (date, mealId) =>
        mutate((d) => {
          const log = d.healthLogs.find((l) => l.date === date)
          if (!log?.quickMeals?.length) return
          log.quickMeals = log.quickMeals.filter((m) => m.id !== mealId)
          if (log.quickMeals.length === 0) delete log.quickMeals
        }),
      upsertSupplement: (supplement) =>
        mutate((d) => {
          if (!d.supplements) d.supplements = []
          const name = supplement.name.trim().slice(0, 80)
          const dose = supplement.dose.trim().slice(0, 40)
          if (!name || !dose) return
          if (supplement.id) {
            const idx = d.supplements.findIndex((s) => s.id === supplement.id)
            if (idx >= 0) {
              d.supplements[idx] = {
                id: supplement.id,
                name,
                dose,
                kind: supplement.kind ?? d.supplements[idx]!.kind,
                schedule: supplement.schedule ?? d.supplements[idx]!.schedule,
              }
              return
            }
          }
          d.supplements.push({
            id: supplement.id ?? newId(),
            name,
            dose,
            kind: supplement.kind ?? 'other',
            schedule: supplement.schedule ?? 'morning',
          })
        }),
      deleteSupplement: (id) =>
        mutate((d) => {
          if (!d.supplements) return
          d.supplements = d.supplements.filter((s) => s.id !== id)
          if (d.supplements.length === 0) delete d.supplements
          if (d.supplementDayLogs) {
            d.supplementDayLogs = d.supplementDayLogs
              .map((row) => ({
                ...row,
                takenSupplementIds: row.takenSupplementIds.filter((tid) => tid !== id),
              }))
              .filter((row) => row.takenSupplementIds.length > 0)
            if (d.supplementDayLogs.length === 0) delete d.supplementDayLogs
          }
        }),
      toggleSupplementTaken: (date, supplementId) =>
        mutate((d) => {
          if (!d.supplementDayLogs) d.supplementDayLogs = []
          const idx = d.supplementDayLogs.findIndex((row) => row.date === date)
          const row =
            idx >= 0
              ? { ...d.supplementDayLogs[idx]! }
              : { date, takenSupplementIds: [] as string[] }
          const taken = new Set(row.takenSupplementIds)
          if (taken.has(supplementId)) taken.delete(supplementId)
          else taken.add(supplementId)
          row.takenSupplementIds = [...taken]
          if (row.takenSupplementIds.length === 0) {
            if (idx >= 0) d.supplementDayLogs.splice(idx, 1)
            if (d.supplementDayLogs.length === 0) delete d.supplementDayLogs
          } else if (idx >= 0) {
            d.supplementDayLogs[idx] = row
          } else {
            d.supplementDayLogs.unshift(row)
          }
        }),
    }),
    [data, ready, loadError, retryLoad, flash, showFlash, showFlashUndo, clearFlash, mutate],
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
