import type { ActivityLevel, MetabolicSex, TrainingGoal } from './types'

export const ACTIVITY_TDEE_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  active: 1.55,
  very_active: 1.725,
}

export type MetabolicField = 'weight' | 'height' | 'age' | 'sex' | 'activity'

export interface MetabolicInput {
  weightKg?: number
  heightCm?: number
  ageYears?: number
  sex?: MetabolicSex
  activityLevel?: ActivityLevel
  goal?: TrainingGoal
}

export interface MacroTargets {
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
}

export interface MetabolicEstimate {
  bmr?: number
  tdee?: number
  targets?: MacroTargets
  missing: MetabolicField[]
}

export function ageFromBirthYear(birthYear: number, now = new Date()): number | undefined {
  if (!Number.isFinite(birthYear)) return undefined
  const year = now.getFullYear()
  const age = year - Math.round(birthYear)
  if (age < 10 || age > 120) return undefined
  return age
}

/** TMB Mifflin–St Jeor (kcal/día). */
export function mifflinStJeorBmr(
  weightKg: number,
  heightCm: number,
  ageYears: number,
  sex: MetabolicSex,
): number | undefined {
  if (weightKg < 20 || weightKg > 400) return undefined
  if (heightCm < 100 || heightCm > 250) return undefined
  if (ageYears < 10 || ageYears > 120) return undefined
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears
  return sex === 'male' ? base + 5 : base - 161
}

export function tdeeFromBmr(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_TDEE_FACTOR[activityLevel])
}

function goalCalorieFactor(goal: TrainingGoal | undefined): number {
  switch (goal) {
    case 'perdida_grasa':
      return 0.85
    case 'hipertrofia':
    case 'fuerza':
      return 1.05
    case 'salud':
    default:
      return 1
  }
}

function proteinPerKg(goal: TrainingGoal | undefined): number {
  switch (goal) {
    case 'perdida_grasa':
      return 2
    case 'hipertrofia':
      return 1.8
    case 'fuerza':
      return 1.6
    case 'salud':
    default:
      return 1.4
  }
}

export function macroTargetsFromTdee(
  calorieTarget: number,
  weightKg: number,
  goal?: TrainingGoal,
): MacroTargets {
  const proteinG = Math.round(proteinPerKg(goal) * weightKg)
  const fatKcal = calorieTarget * 0.275
  const fatG = Math.round(fatKcal / 9)
  const proteinKcal = proteinG * 4
  const carbsKcal = Math.max(0, calorieTarget - proteinKcal - fatG * 9)
  const carbsG = Math.round(carbsKcal / 4)
  return {
    calories: Math.round(calorieTarget),
    proteinG,
    carbsG,
    fatG,
  }
}

export function estimateMetabolism(input: MetabolicInput): MetabolicEstimate {
  const missing: MetabolicField[] = []
  if (input.weightKg == null || input.weightKg <= 0) missing.push('weight')
  if (input.heightCm == null || input.heightCm <= 0) missing.push('height')
  if (input.ageYears == null || input.ageYears <= 0) missing.push('age')
  if (!input.sex) missing.push('sex')
  if (!input.activityLevel) missing.push('activity')

  if (
    missing.length > 0 ||
    input.weightKg == null ||
    input.heightCm == null ||
    input.ageYears == null ||
    !input.sex ||
    !input.activityLevel
  ) {
    return { missing }
  }

  const bmr = mifflinStJeorBmr(input.weightKg, input.heightCm, input.ageYears, input.sex)
  if (bmr == null) return { missing: ['weight', 'height', 'age', 'sex'] }

  const tdee = tdeeFromBmr(bmr, input.activityLevel)
  const calorieTarget = tdee * goalCalorieFactor(input.goal)
  const targets = macroTargetsFromTdee(calorieTarget, input.weightKg, input.goal)

  return {
    bmr: Math.round(bmr),
    tdee,
    targets,
    missing: [],
  }
}