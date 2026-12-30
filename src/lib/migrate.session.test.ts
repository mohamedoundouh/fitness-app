import { describe, expect, it } from 'vitest'
import { normalizeAppData } from './migrate'
import { createDefaultData } from './defaults'

describe('normalizeAppData gym phase 2', () => {
  it('keeps legacy sessions without blocks', () => {
    const data = createDefaultData()
    data.sessions.push({
      id: 's1',
      date: '2026-01-01',
      exercises: [{ id: 'se1', exerciseId: data.exercises[0]!.id, sets: [{ id: 'w1', reps: 8, kg: 60 }] }],
    })
    const next = normalizeAppData(data)
    expect(next.sessions[0]!.blocks).toBeUndefined()
    expect(next.sessions[0]!.exercises[0]!.sets[0]!.kg).toBe(60)
  })

  it('normalizes cardio and mobility blocks', () => {
    const data = createDefaultData()
    data.sessions.push({
      id: 's2',
      date: '2026-01-02',
      exercises: [],
      blocks: [
        {
          id: 'c1',
          kind: 'cardio',
          durationMinutes: 25,
          distanceKm: 5,
          avgHeartRateBpm: 150,
        },
        {
          id: 'm1',
          kind: 'mobility',
          durationMinutes: 10,
          label: 'Cadera',
        },
      ],
      quickTemplateId: 'hiit',
    })
    const next = normalizeAppData(data)
    const session = next.sessions.find((s) => s.date === '2026-01-02')!
    expect(session.blocks).toHaveLength(2)
    expect(session.blocks![0]!.kind).toBe('cardio')
    expect(session.quickTemplateId).toBe('hiit')
  })

  it('adds optional heart rate fields on profile', () => {
    const data = createDefaultData()
    data.userProfile = {
      displayName: 'Ana',
      goal: 'salud',
      onboardingComplete: true,
      createdAt: new Date().toISOString(),
      restingHeartRateBpm: 55,
      maxHeartRateBpm: 190,
    }
    const next = normalizeAppData(data)
    expect(next.userProfile?.restingHeartRateBpm).toBe(55)
    expect(next.userProfile?.maxHeartRateBpm).toBe(190)
  })
})