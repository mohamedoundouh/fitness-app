import { DEFAULT_MUSCLE_GROUPS, createDefaultData } from './defaults'
import type { AppData, Exercise, GymSession, HealthLog, SessionExercise, WorkoutSet } from './types'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function safeSets(sets: unknown): WorkoutSet[] {
  if (!Array.isArray(sets)) return []
  return sets
    .filter((s): s is WorkoutSet => !!s && typeof s === 'object' && 'id' in s)
    .map((s) => ({
      id: String((s as WorkoutSet).id || crypto.randomUUID()),
      reps: Math.max(0, Number((s as WorkoutSet).reps) || 0),
      kg: Math.max(0, Number((s as WorkoutSet).kg) || 0),
    }))
}

function safeSessionExercises(list: unknown): SessionExercise[] {
  if (!Array.isArray(list)) return []
  return list
    .filter((e): e is SessionExercise => !!e && typeof e === 'object' && 'id' in e)
    .map((e) => ({
      id: String(e.id || crypto.randomUUID()),
      exerciseId: String(e.exerciseId ?? ''),
      sets: safeSets(e.sets),
    }))
}

function mergeSessions(sessions: GymSession[]): GymSession[] {
  const byDate = new Map<string, GymSession>()
  for (const session of sessions) {
    const prev = byDate.get(session.date)
    if (!prev) {
      byDate.set(session.date, session)
      continue
    }
    const richer = session.exercises.length >= prev.exercises.length ? session : prev
    const other = richer === session ? prev : session
    const seen = new Set(richer.exercises.map((e) => e.id))
    byDate.set(session.date, {
      ...richer,
      exercises: [...richer.exercises, ...other.exercises.filter((e) => !seen.has(e.id))],
    })
  }
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date))
}

function safeSessions(sessions: unknown): GymSession[] {
  if (!Array.isArray(sessions)) return []
  const cleaned = sessions
    .filter((s): s is GymSession => !!s && typeof s === 'object' && 'id' in s && typeof s.date === 'string')
    .filter((s) => ISO_DATE.test(s.date))
    .map((s) => ({
      id: String(s.id || crypto.randomUUID()),
      date: s.date,
      exercises: safeSessionExercises(s.exercises),
    }))
  return mergeSessions(cleaned)
}

function mergeHealthLogs(logs: HealthLog[]): HealthLog[] {
  const byDate = new Map<string, HealthLog>()
  for (const log of logs) {
    const prev = byDate.get(log.date)
    if (!prev) {
      byDate.set(log.date, log)
      continue
    }
    byDate.set(log.date, {
      id: prev.id,
      date: log.date,
      weightKg: log.weightKg ?? prev.weightKg,
      bodyFat: log.bodyFat ?? prev.bodyFat,
      calories: log.calories ?? prev.calories,
      protein: log.protein ?? prev.protein,
      carbs: log.carbs ?? prev.carbs,
      fat: log.fat ?? prev.fat,
    })
  }
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date))
}

function safeHealthLogs(logs: unknown): HealthLog[] {
  if (!Array.isArray(logs)) return []
  const cleaned = logs
    .filter((l): l is HealthLog => !!l && typeof l === 'object' && 'id' in l && typeof l.date === 'string')
    .filter((l) => ISO_DATE.test(l.date))
    .map((l) => ({
      id: String(l.id || crypto.randomUUID()),
      date: l.date,
      weightKg: bounded(numOpt(l.weightKg), 20, 400),
      bodyFat: bounded(numOpt(l.bodyFat), 0, 80),
      calories: bounded(numOpt(l.calories), 0, 20000),
      protein: bounded(numOpt(l.protein), 0, 1000),
      carbs: bounded(numOpt(l.carbs), 0, 2000),
      fat: bounded(numOpt(l.fat), 0, 1000),
    }))
  return mergeHealthLogs(cleaned)
}

function numOpt(v: unknown): number | undefined {
  if (v == null || v === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

function bounded(v: number | undefined, min: number, max: number): number | undefined {
  if (v == null) return undefined
  if (v < min || v > max) return undefined
  return v
}

function safeExercises(list: unknown, fallback: Exercise[]): Exercise[] {
  if (!Array.isArray(list)) return fallback
  const seen = new Set<string>()
  const exercises: Exercise[] = []
  for (const raw of list) {
    if (!raw || typeof raw !== 'object' || !('id' in raw)) continue
    const id = String((raw as Exercise).id || crypto.randomUUID())
    if (seen.has(id)) continue
    seen.add(id)
    exercises.push({
      id,
      name: String((raw as Exercise).name ?? '').trim() || 'Sin nombre',
      muscleGroup: String((raw as Exercise).muscleGroup ?? 'otros').trim().toLowerCase() || 'otros',
    })
  }
  return exercises
}

function mergeMuscleGroups(stored: unknown): string[] {
  const extras = Array.isArray(stored)
    ? stored.map((g) => String(g).trim().toLowerCase()).filter(Boolean)
    : []
  const merged: string[] = [...DEFAULT_MUSCLE_GROUPS]
  for (const group of extras) {
    if (!merged.includes(group)) merged.push(group)
  }
  return merged
}

export function normalizeAppData(stored: Partial<AppData> | undefined): AppData {
  const defaults = createDefaultData()
  if (!stored) return defaults

  const hasStoredExercises = Array.isArray(stored.exercises)
  const exercises = hasStoredExercises ? safeExercises(stored.exercises, []) : defaults.exercises

  const height = Number(stored.profile?.heightCm)
  const heightCm = Number.isFinite(height) && height >= 100 && height <= 250 ? height : defaults.profile.heightCm

  return {
    muscleGroups: mergeMuscleGroups(stored.muscleGroups),
    exercises,
    sessions: safeSessions(stored.sessions),
    profile: {
      heightCm,
      baselineBodyFat: bounded(numOpt(stored.profile?.baselineBodyFat), 0, 80),
    },
    healthLogs: safeHealthLogs(stored.healthLogs),
  }
}
