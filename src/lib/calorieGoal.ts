import { GOAL_LABEL } from './routineEngine'
import type { TrainingGoal } from './types'

/** Factor multiplicador sobre TDEE según objetivo de entreno. */
export function goalCalorieFactor(goal: TrainingGoal | undefined): number {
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

export function calorieTargetFromTdee(tdee: number, goal: TrainingGoal | undefined): number {
  return Math.round(tdee * goalCalorieFactor(goal))
}

export interface CalorieGoalCopy {
  headline: string
  detail?: string
  technical?: string
}

/** Texto orientativo del objetivo calórico (modo simple). */
export function plainCalorieGoalSummary(
  goal: TrainingGoal | undefined,
  tdee: number,
  calorieTarget: number,
): CalorieGoalCopy {
  const goalLabel = GOAL_LABEL[goal ?? 'salud']
  const delta = calorieTarget - tdee
  if (goal === 'perdida_grasa') {
    return {
      headline: `Para bajar grasa con calma, apunta a unas ${calorieTarget} kcal al día.`,
      detail: `Eso es algo menos de lo que gastas (${tdee} kcal estimadas): un pequeño déficit, no una dieta extrema.`,
    }
  }
  if (goal === 'hipertrofia' || goal === 'fuerza') {
    return {
      headline: `Para ganar músculo (${goalLabel.toLowerCase()}), apunta a unas ${calorieTarget} kcal al día.`,
      detail: `Un poco por encima de tu gasto estimado (${tdee} kcal) deja margen para crecer sin pasarte.`,
    }
  }
  if (delta === 0) {
    return {
      headline: `Para mantener peso y cuidar la salud, apunta a unas ${calorieTarget} kcal al día.`,
      detail: 'En línea con lo que gastas según tu actividad de hoy.',
    }
  }
  return {
    headline: `Tu objetivo orientativo son unas ${calorieTarget} kcal al día.`,
    detail: `Basado en tu gasto estimado (${tdee} kcal) y el objetivo ${goalLabel.toLowerCase()}.`,
  }
}

/** Detalle técnico para modo experto + FieldHelp. */
export function expertCalorieGoalDetail(
  goal: TrainingGoal | undefined,
  tdee: number,
  calorieTarget: number,
  bmr?: number,
): string {
  const factor = goalCalorieFactor(goal)
  const factorPct = Math.round(factor * 100)
  const bmrPart =
    bmr != null ? ` TMB ${bmr} kcal → TDEE ${tdee} kcal (Mifflin–St Jeor × actividad).` : ''
  return `Objetivo ${calorieTarget} kcal = TDEE × ${factor} (${factorPct}%).${bmrPart}`
}