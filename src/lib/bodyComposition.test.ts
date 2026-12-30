import { describe, expect, it } from 'vitest'
import { navyBodyFatPercent, navyFromCheckInMeasures } from './bodyComposition'

describe('navyBodyFatPercent', () => {
  it('returns missing when inputs incomplete', () => {
    expect(navyBodyFatPercent({ sex: 'male' }).reason).toBe('missing')
  })

  it('computes male body fat with valid measures', () => {
    const r = navyBodyFatPercent({
      sex: 'male',
      heightCm: 180,
      waistCm: 85,
      neckCm: 38,
    })
    expect(r.percent).toBeGreaterThan(5)
    expect(r.percent).toBeLessThan(35)
    expect(r.reason).toBeUndefined()
  })

  it('requires hip for female', () => {
    const r = navyBodyFatPercent({
      sex: 'female',
      heightCm: 165,
      waistCm: 70,
      neckCm: 32,
    })
    expect(r.reason).toBe('female_needs_hip')
  })

  it('rejects invalid geometry', () => {
    const r = navyBodyFatPercent({
      sex: 'male',
      heightCm: 180,
      waistCm: 30,
      neckCm: 38,
    })
    expect(r.reason).toBe('invalid')
  })

  it('navyFromCheckInMeasures uses profile sex and height', () => {
    const r = navyFromCheckInMeasures(
      { waistCm: 72, neckCm: 34, hipsCm: 98 },
      { heightCm: 168, sex: 'female' },
    )
    expect(r.percent).toBeDefined()
  })
})
