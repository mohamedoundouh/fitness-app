import { describe, expect, it } from 'vitest'
import {
  calorieTargetFromTdee,
  goalCalorieFactor,
  plainCalorieGoalSummary,
} from './calorieGoal'
import { estimateMetabolism } from './metabolism'

describe('goalCalorieFactor', () => {
  it('applies déficit for fat loss', () => {
    expect(goalCalorieFactor('perdida_grasa')).toBe(0.85)
  })

  it('applies surplus for muscle goals', () => {
    expect(goalCalorieFactor('hipertrofia')).toBe(1.05)
    expect(goalCalorieFactor('fuerza')).toBe(1.05)
  })

  it('defaults to maintenance when goal missing', () => {
    expect(goalCalorieFactor(undefined)).toBe(1)
    expect(goalCalorieFactor('salud')).toBe(1)
  })
})

describe('calorieTargetFromTdee', () => {
  it('rounds to whole kcal', () => {
    expect(calorieTargetFromTdee(2001, 'salud')).toBe(2001)
    expect(calorieTargetFromTdee(2000, 'perdida_grasa')).toBe(1700)
  })
})

describe('plainCalorieGoalSummary', () => {
  it('mentions deficit in simple language', () => {
    const copy = plainCalorieGoalSummary('perdida_grasa', 2500, 2125)
    expect(copy.headline).toContain('2125')
    expect(copy.detail).toContain('2500')
  })
})

describe('estimateMetabolism goal edge cases', () => {
  it('fat loss target is below TDEE', () => {
    const est = estimateMetabolism({
      weightKg: 70,
      heightCm: 175,
      ageYears: 35,
      sex: 'female',
      activityLevel: 'light',
      goal: 'perdida_grasa',
    })
    expect(est.targets!.calories).toBeLessThan(est.tdee!)
  })

  it('hypertrophy target is above TDEE', () => {
    const est = estimateMetabolism({
      weightKg: 90,
      heightCm: 185,
      ageYears: 22,
      sex: 'male',
      activityLevel: 'very_active',
      goal: 'hipertrofia',
    })
    expect(est.targets!.calories).toBeGreaterThan(est.tdee!)
  })

  it('low weight still yields protein target', () => {
    const est = estimateMetabolism({
      weightKg: 48,
      heightCm: 160,
      ageYears: 45,
      sex: 'female',
      activityLevel: 'sedentary',
      goal: 'salud',
    })
    expect(est.targets!.proteinG).toBeGreaterThanOrEqual(48)
    expect(est.targets!.calories).toBe(est.tdee)
  })
})