import { describe, expect, it } from 'vitest'
import { kpiDataDateHint, kpiHintWithDate, latestHealthLogWithWeight } from './metrics'
import type { HealthLog } from './types'

describe('kpiDataDateHint', () => {
  it('returns undefined when date is today', () => {
    expect(kpiDataDateHint('2026-01-15', '2026-01-15')).toBeUndefined()
  })

  it('returns short es-ES label for other dates', () => {
    const hint = kpiDataDateHint('2025-12-20', '2026-01-15')
    expect(hint).toBeTruthy()
    expect(hint).toMatch(/20/)
  })

  it('falls back to iso on invalid date', () => {
    expect(kpiDataDateHint('not-a-date', '2026-01-15')).toBe('not-a-date')
  })
})

describe('kpiHintWithDate', () => {
  it('uses fallback when data is from today', () => {
    expect(kpiHintWithDate('último', '2026-01-15', '2026-01-15')).toBe('último')
  })

  it('prefers date hint when not today', () => {
    const hint = kpiHintWithDate('último', '2025-11-01', '2026-01-15')
    expect(hint).not.toBe('último')
  })
})

describe('latestHealthLogWithWeight', () => {
  it('picks most recent log with positive weight', () => {
    const logs: HealthLog[] = [
      { id: '1', date: '2026-01-10', weightKg: 80 },
      { id: '2', date: '2026-01-12', weightKg: 79 },
      { id: '3', date: '2026-01-11', weightKg: undefined },
    ]
    expect(latestHealthLogWithWeight(logs)?.date).toBe('2026-01-12')
  })
})