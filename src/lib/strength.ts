import type { SessionExercise, WorkoutSet } from './types'

/** 1RM estimado (fórmula de Epley): peso × (1 + reps/30). */
export function estimateOneRepMaxEpley(
  weightKg: number,
  reps: number | null | undefined,
): number | null {
  if (!Number.isFinite(weightKg) || weightKg <= 0) return null
  if (reps == null || !Number.isFinite(reps) || reps < 0) return null
  if (reps <= 1) return weightKg
  return weightKg * (1 + reps / 30)
}

export function bestEstimatedOneRmFromSets(sets: Pick<WorkoutSet, 'reps' | 'kg'>[]): number | null {
  let best: number | null = null
  for (const set of sets) {
    const e1rm = estimateOneRepMaxEpley(set.kg, set.reps)
    if (e1rm == null) continue
    if (best == null || e1rm > best) best = e1rm
  }
  return best
}

export function bestEstimatedOneRmForSessionExercise(se: SessionExercise): number | null {
  if (se.category === 'cardio' || se.category === 'mobility') return null
  return bestEstimatedOneRmFromSets(se.sets)
}

export function formatEstimatedOneRm(kg: number): string {
  const rounded = Math.round(kg * 10) / 10
  return `${String(rounded).replace('.', ',')} kg e1RM`
}