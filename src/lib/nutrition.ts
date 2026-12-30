import type { HealthLog, QuickMeal } from './types'

export interface DayMacroTotals {
  calories: number
  protein: number
  carbs: number
  fat: number
  quickMealCount: number
}

function num(v: number | undefined): number {
  return v != null && Number.isFinite(v) ? v : 0
}

export function sumQuickMeals(meals: QuickMeal[] | undefined): Omit<DayMacroTotals, 'quickMealCount'> {
  if (!meals?.length) {
    return { calories: 0, protein: 0, carbs: 0, fat: 0 }
  }
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + num(m.calories),
      protein: acc.protein + num(m.protein),
      carbs: acc.carbs + num(m.carbs),
      fat: acc.fat + num(m.fat),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  )
}

/** Macros manuales del HealthLog + comidas rápidas del mismo día. */
export function aggregateDayNutrition(log: HealthLog | undefined): DayMacroTotals {
  if (!log) {
    return { calories: 0, protein: 0, carbs: 0, fat: 0, quickMealCount: 0 }
  }
  const fromMeals = sumQuickMeals(log.quickMeals)
  return {
    calories: num(log.calories) + fromMeals.calories,
    protein: num(log.protein) + fromMeals.protein,
    carbs: num(log.carbs) + fromMeals.carbs,
    fat: num(log.fat) + fromMeals.fat,
    quickMealCount: log.quickMeals?.length ?? 0,
  }
}

export function macroProgress(consumed: number, target: number | undefined): number | undefined {
  if (target == null || target <= 0) return undefined
  return consumed / target
}