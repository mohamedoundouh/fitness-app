import { createDefaultData } from "./defaults"
import type { AppData, GymSession, HealthLog, SessionExercise, WorkoutSet } from "./types"

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function safeSets(sets: unknown): WorkoutSet[] {
  if (!Array.isArray(sets)) return []
  return sets
    .filter((s): s is WorkoutSet => !!s && typeof s === "object" && "id" in s)
    .map((s) => ({
      id: String((s as WorkoutSet).id),
      reps: Math.max(0, Number((s as WorkoutSet).reps) || 0),
      kg: Math.max(0, Number((s as WorkoutSet).kg) || 0),
    }))
}

function safeSessionExercises(list: unknown): SessionExercise[] {
  if (!Array.isArray(list)) return []
  return list
    .filter((e): e is SessionExercise => !!e && typeof e === "object" && "id" in e)
    .map((e) => ({
      id: String(e.id),
      exerciseId: String(e.exerciseId ?? ""),
      sets: safeSets(e.sets).length ? safeSets(e.sets) : [{ id: crypto.randomUUID(), reps: 10, kg: 0 }],
    }))
}

function safeSessions(sessions: unknown): GymSession[] {
  if (!Array.isArray(sessions)) return []
  return sessions
    .filter((s): s is GymSession => !!s && typeof s === "object" && "id" in s && typeof s.date === "string")
    .filter((s) => ISO_DATE.test(s.date))
    .map((s) => ({
      id: String(s.id),
      date: s.date,
      exercises: safeSessionExercises(s.exercises),
    }))
}

function safeHealthLogs(logs: unknown): HealthLog[] {
  if (!Array.isArray(logs)) return []
  return logs
    .filter((l): l is HealthLog => !!l && typeof l === "object" && "id" in l && typeof l.date === "string")
    .filter((l) => ISO_DATE.test(l.date))
    .map((l) => ({
      id: String(l.id),
      date: l.date,
      weightKg: numOpt(l.weightKg),
      bodyFat: numOpt(l.bodyFat),
      calories: numOpt(l.calories),
      protein: numOpt(l.protein),
      carbs: numOpt(l.carbs),
      fat: numOpt(l.fat),
    }))
}

function numOpt(v: unknown): number | undefined {
  if (v == null || v === "") return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

export function normalizeAppData(stored: Partial<AppData> | undefined): AppData {
  const defaults = createDefaultData()
  if (!stored) return defaults

  const muscleGroups =
    stored.muscleGroups?.length && Array.isArray(stored.muscleGroups)
      ? stored.muscleGroups.map((g) => String(g).trim().toLowerCase()).filter(Boolean)
      : defaults.muscleGroups

  const exercises =
    stored.exercises?.length && Array.isArray(stored.exercises)
      ? stored.exercises.map((e) => ({
          id: String(e.id),
          name: String(e.name ?? "").trim() || "Sin nombre",
          muscleGroup: String(e.muscleGroup ?? "otros").toLowerCase(),
        }))
      : defaults.exercises

  return {
    muscleGroups: muscleGroups.length ? muscleGroups : defaults.muscleGroups,
    exercises: exercises.length ? exercises : defaults.exercises,
    sessions: safeSessions(stored.sessions),
    profile: {
      heightCm: Math.max(0, Number(stored.profile?.heightCm) || defaults.profile.heightCm),
      baselineBodyFat: numOpt(stored.profile?.baselineBodyFat),
    },
    healthLogs: safeHealthLogs(stored.healthLogs),
  }
}
