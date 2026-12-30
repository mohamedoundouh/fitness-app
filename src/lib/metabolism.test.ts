import { describe, expect, it } from 'vitest'
import {
  ACTIVITY_TDEE_FACTOR,
  ageFromBirthYear,
  estimateMetabolism,
  mifflinStJeorBmr,
  tdeeFromBmr,
} from './metabolism'

describe('mifflinStJeorBmr', () => {
  it('computes male BMR (reference case)', () => {
    const bmr = mifflinStJeorBmr(80, 180, 30, 'male')
    expect(bmr).toBe(10 * 80 + 6.25 * 180 - 5 * 30 + 5)
  })

  it('computes female BMR lower than male at same inputs', () => {
    const male = mifflinStJeorBmr(65, 165, 28, 'male')
    const female = mifflinStJeorBmr(65, 165, 28, 'female')
    expect(male! - female!).toBe(166)
  })

  it('returns undefined for invalid weight', () => {
    expect(mifflinStJeorBmr(10, 170, 25, 'male')).toBeUndefined()
  })
})

describe('tdeeFromBmr', () => {
  it('applies activity factor', () => {
    const bmr = 1800
    expect(tdeeFromBmr(bmr, 'sedentary')).toBe(Math.round(bmr * ACTIVITY_TDEE_FACTOR.sedentary))
    expect(tdeeFromBmr(bmr, 'very_active')).toBe(Math.round(bmr * ACTIVITY_TDEE_FACTOR.very_active))
  })
})

describe('estimateMetabolism', () => {
  it('lists missing fields when incomplete', () => {
    const est = estimateMetabolism({ heightCm: 175 })
    expect(est.bmr).toBeUndefined()
    expect(est.missing).toContain('weight')
    expect(est.missing).toContain('age')
    expect(est.missing).toContain('sex')
    expect(est.missing).toContain('activity')
  })

  it('returns targets when profile is complete', () => {
    const est = estimateMetabolism({
      weightKg: 75,
      heightCm: 178,
      ageYears: 32,
      sex: 'male',
      activityLevel: 'active',
      goal: 'hipertrofia',
    })
    expect(est.bmr).toBeGreaterThan(1500)
    expect(est.tdee).toBeGreaterThan(est.bmr!)
    expect(est.targets?.calories).toBeGreaterThan(est.tdee!)
    expect(est.targets?.proteinG).toBeGreaterThan(100)
    expect(est.missing).toHaveLength(0)
  })
})

describe('ageFromBirthYear', () => {
  it('derives age from birth year', () => {
    expect(ageFromBirthYear(1990, new Date('2026-06-01'))).toBe(36)
  })
})