import type { Exercise, GymSession } from './types'
import { exerciseStem } from './adviceStems'

/** Series indirectas fraccionales (orientación Pelland / práctica división). */
export interface FractionalCredit {
  group: string
  fraction: number
}

const BY_STEM: Record<string, FractionalCredit[]> = {
  press: [
    { group: 'tríceps', fraction: 0.35 },
    { group: 'hombros', fraction: 0.25 },
  ],
  pull: [{ group: 'bíceps', fraction: 0.3 }],
  squat: [{ group: 'glúteos', fraction: 0.4 }],
  hinge: [{ group: 'glúteos', fraction: 0.45 }],
  bridge: [{ group: 'piernas', fraction: 0.2 }],
}

export function fractionalCreditsForExercise(exercise: Exercise): FractionalCredit[] {
  const stem = exerciseStem(exercise.name)
  return BY_STEM[stem] ?? []
}

export function effectiveSetsForGroup(
  sessions: GymSession[],
  exercises: Exercise[],
  group: string,
  includeFractional: boolean,
): { primary: number; fractional: number; total: number } {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  let primary = 0
  let fractional = 0

  for (const session of sessions) {
    for (const se of session.exercises) {
      const ex = byId.get(se.exerciseId)
      if (!ex) continue
      const sets = se.sets.filter((s) => s.reps > 0).length
      if (sets === 0) continue
      if (ex.muscleGroup === group) primary += sets
      if (includeFractional) {
        for (const credit of fractionalCreditsForExercise(ex)) {
          if (credit.group === group) fractional += sets * credit.fraction
        }
      }
    }
  }

  const total = primary + fractional
  return { primary, fractional, total }
}