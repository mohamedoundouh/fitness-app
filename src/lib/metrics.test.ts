import { describe, expect, it } from 'vitest'
import {
  kpiDataDateHint,
  kpiHintWithDate,
  kpiWeightHint,
  latestHealthLogWithWeight,
} from './metrics'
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

describe('kpiWeightHint', () => {
  it('shows delta or IMC when data is from today', () => {
    expect(
      kpiWeightHint({ date: '2026-01-15', today: '2026-01-15', deltaKg: 0.5, fallbackWhenToday: 'último' }),
    ).toBe('+0,5 kg')
    expect(
      kpiWeightHint({ date: '2026-01-15', today: '2026-01-15', bmi: '24,5', fallbackWhenToday: 'último' }),
    ).toBe('IMC 24,5')
    expect(kpiWeightHint({ date: '2026-01-15', today: '2026-01-15', fallbackWhenToday: 'último' })).toBe('último')
  })

  it('combines short date with delta or IMC when not today', () => {
    const withDelta = kpiWeightHint({ date: '2025-12-20', today: '2026-01-15', deltaKg: -1.2 })
    expect(withDelta).toMatch(/20/)
    expect(withDelta).toContain('-1,2 kg')

    const withBmi = kpiWeightHint({
      date: '2025-12-20',
      today: '2026-01-15',
      bmi: '23,1',
      fallbackWhenToday: 'en Salud',
    })
    expect(withBmi).toMatch(/20/)
    expect(withBmi).toContain('IMC 23,1')
  })

  it('shows only date when not today without delta or bmi', () => {
    const hint = kpiWeightHint({ date: '2025-11-01', today: '2026-01-15', fallbackWhenToday: 'último' })
    expect(hint).toMatch(/1|nov/i)
    expect(hint).not.toContain('último')
  })

  it('appends outside range note', () => {
    expect(
      kpiWeightHint({
        date: '2026-01-15',
        today: '2026-01-15',
        deltaKg: 0.3,
        outsideRangeNote: 'fuera de 12 sem',
      }),
    ).toBe('+0,3 kg · fuera de 12 sem')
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