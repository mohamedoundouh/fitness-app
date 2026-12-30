import { describe, expect, it } from 'vitest'
import { normalizeAppData } from './migrate'
import { createDefaultData } from './defaults'

describe('normalizeAppData nutrition phase 3', () => {
  it('preserves quick meals on health logs', () => {
    const data = createDefaultData()
    data.healthLogs.push({
      id: 'h1',
      date: '2026-01-05',
      calories: 2000,
      quickMeals: [{ id: 'qm1', name: 'Tostada', calories: 280, protein: 12 }],
    })
    const next = normalizeAppData(data)
    expect(next.healthLogs[0]!.quickMeals).toHaveLength(1)
    expect(next.healthLogs[0]!.quickMeals![0]!.name).toBe('Tostada')
    expect(next.healthLogs[0]!.calories).toBe(2000)
  })

  it('normalizes supplements and day logs', () => {
    const data = createDefaultData()
    data.profile.sex = 'female'
    data.profile.birthYear = 1992
    data.supplements = [
      {
        id: 's1',
        name: 'Creatina',
        kind: 'creatine',
        dose: '5 g',
        schedule: 'workout',
      },
    ]
    data.supplementDayLogs = [
      { date: '2026-01-05', takenSupplementIds: ['s1', 's1'] },
    ]
    const next = normalizeAppData(data)
    expect(next.profile.sex).toBe('female')
    expect(next.profile.birthYear).toBe(1992)
    expect(next.supplements).toHaveLength(1)
    expect(next.supplementDayLogs![0]!.takenSupplementIds).toEqual(['s1'])
  })

  it('legacy data without nutrition fields stays valid', () => {
    const data = createDefaultData()
    data.healthLogs.push({ id: 'h2', date: '2026-01-01', weightKg: 70 })
    const next = normalizeAppData(data)
    expect(next.healthLogs[0]!.quickMeals).toBeUndefined()
    expect(next.supplements).toBeUndefined()
    expect(next.supplementDayLogs).toBeUndefined()
  })
})