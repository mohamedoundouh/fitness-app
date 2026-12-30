import { describe, expect, it } from 'vitest'
import {
  recoveryFromCheckIn,
  sleepEfficiencyPercent,
  shouldShowRecoveryAlert,
} from './sleepRecovery'

describe('sleepEfficiencyPercent', () => {
  it('returns undefined without both values', () => {
    expect(sleepEfficiencyPercent(7, undefined)).toBeUndefined()
    expect(sleepEfficiencyPercent(undefined, 8)).toBeUndefined()
  })

  it('computes asleep over in bed', () => {
    expect(sleepEfficiencyPercent(7, 8)).toBe(88)
    expect(sleepEfficiencyPercent(6, 6)).toBe(100)
  })

  it('rejects asleep greater than in bed', () => {
    expect(sleepEfficiencyPercent(9, 8)).toBeUndefined()
  })
})

describe('recoveryFromCheckIn', () => {
  it('marks short sleep and low score', () => {
    const r = recoveryFromCheckIn({ sleepHours: 5, energy: 2, stress: 4 })
    expect(r.flags).toContain('sleep_short')
    expect(r.score).toBeDefined()
    expect(r.status === 'low' || r.status === 'moderate').toBe(true)
  })

  it('uses hrv when present', () => {
    const good = recoveryFromCheckIn({ sleepHours: 8, hrvMs: 60, energy: 4 })
    const low = recoveryFromCheckIn({ sleepHours: 8, hrvMs: 20, energy: 4 })
    expect((good.score ?? 0) > (low.score ?? 0)).toBe(true)
    expect(low.flags).toContain('low_hrv')
  })
})

describe('shouldShowRecoveryAlert', () => {
  it('alerts on short sleep or low recovery', () => {
    expect(shouldShowRecoveryAlert({ status: 'good', flags: [] }, 6)).toBe(true)
    expect(shouldShowRecoveryAlert({ status: 'low', flags: [] }, 8)).toBe(true)
    expect(shouldShowRecoveryAlert({ status: 'good', flags: ['low_hrv'] }, 8)).toBe(true)
    expect(shouldShowRecoveryAlert({ status: 'excellent', flags: [] }, 8)).toBe(false)
  })
})
