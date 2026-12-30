import { describe, expect, it } from 'vitest'
import { normalizeAppData } from './migrate'
import { createDefaultData } from './defaults'

describe('normalizeAppData phase 4 salud', () => {
  it('normalizes sleep recovery and habit fields on check-ins', () => {
    const data = createDefaultData()
    data.checkIns.push({
      id: 'c1',
      date: '2026-01-10',
      mood: 4,
      sleepHours: 6.5,
      sleepInBedHours: 8,
      restingHeartRateBpm: 58,
      hrvMs: 42,
      habits: {
        breathingMinutes: 5,
        meditationMinutes: 10,
        customDone: true,
      },
    })
    const next = normalizeAppData(data)
    const row = next.checkIns.find((c) => c.date === '2026-01-10')
    expect(row?.sleepInBedHours).toBe(8)
    expect(row?.restingHeartRateBpm).toBe(58)
    expect(row?.hrvMs).toBe(42)
    expect(row?.habits?.breathingMinutes).toBe(5)
    expect(row?.habits?.customDone).toBe(true)
  })

  it('normalizes resting HR and HRV on health logs', () => {
    const data = createDefaultData()
    data.healthLogs.push({
      id: 'h1',
      date: '2026-01-10',
      weightKg: 72,
      restingHeartRateBpm: 55,
      hrvMs: 48,
    })
    const next = normalizeAppData(data)
    expect(next.healthLogs[0]!.restingHeartRateBpm).toBe(55)
    expect(next.healthLogs[0]!.hrvMs).toBe(48)
  })

  it('legacy check-ins without phase 4 fields stay valid', () => {
    const data = createDefaultData()
    data.checkIns.push({ id: 'c2', date: '2026-01-01', sleepHours: 7 })
    const next = normalizeAppData(data)
    const row = next.checkIns.find((c) => c.date === '2026-01-01')
    expect(row?.sleepHours).toBe(7)
    expect(row?.sleepInBedHours).toBeUndefined()
    expect(row?.habits).toBeUndefined()
  })
})
