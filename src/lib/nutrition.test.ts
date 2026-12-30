import { describe, expect, it } from 'vitest'
import { aggregateDayNutrition, sumQuickMeals } from './nutrition'
import type { HealthLog } from './types'

describe('sumQuickMeals', () => {
  it('sums quick meal macros', () => {
    const total = sumQuickMeals([
      { id: '1', name: 'A', calories: 400, protein: 30, carbs: 40, fat: 10 },
      { id: '2', name: 'B', calories: 200, protein: 5 },
    ])
    expect(total).toEqual({ calories: 600, protein: 35, carbs: 40, fat: 10 })
  })
})

describe('aggregateDayNutrition', () => {
  it('combines manual log and quick meals', () => {
    const log: HealthLog = {
      id: 'l1',
      date: '2026-01-01',
      calories: 500,
      protein: 40,
      carbs: 50,
      fat: 15,
      quickMeals: [{ id: 'm1', name: 'Snack', calories: 150, protein: 10, carbs: 12, fat: 4 }],
    }
    const day = aggregateDayNutrition(log)
    expect(day.calories).toBe(650)
    expect(day.protein).toBe(50)
    expect(day.carbs).toBe(62)
    expect(day.fat).toBe(19)
    expect(day.quickMealCount).toBe(1)
  })

  it('returns zeros when no log', () => {
    expect(aggregateDayNutrition(undefined)).toEqual({
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      quickMealCount: 0,
    })
  })
})