import { describe, expect, it } from 'vitest'
import type { Exercise, GymSession, UserProfile } from './types'
import {
  detectSetPersonalRecord,
  exerciseMatchesAvoidPatterns,
  filterCatalogForProfile,
  isTravelBodyweightMode,
  loadSuggestionFromSessionRpe,
  suggestBodyweightSession,
} from './trainingEngine'

const catalog: Exercise[] = [
  { id: '1', name: 'Sentadilla', muscleGroup: 'piernas' },
  { id: '2', name: 'Peso muerto', muscleGroup: 'piernas' },
  { id: '3', name: 'Dominadas', muscleGroup: 'espalda' },
  { id: '4', name: 'Plancha', muscleGroup: 'core' },
  { id: '5', name: 'Press banca', muscleGroup: 'pecho' },
]

describe('equipment and lesion filtering', () => {
  it('filters hinge when avoidPatterns includes hinge', () => {
    expect(exerciseMatchesAvoidPatterns({ name: 'Peso muerto' }, ['hinge'])).toBe(true)
    const profile: UserProfile = {
      displayName: 't',
      goal: 'hipertrofia',
      onboardingComplete: true,
      createdAt: '',
      avoidPatterns: ['hinge'],
    }
    const filtered = filterCatalogForProfile(catalog, profile)
    expect(filtered.some((e) => e.name === 'Peso muerto')).toBe(false)
    expect(filtered.some((e) => e.name === 'Sentadilla')).toBe(true)
  })

  it('filters muscle groups and equipment for travel', () => {
    const profile: UserProfile = {
      displayName: 't',
      goal: 'salud',
      onboardingComplete: true,
      createdAt: '',
      equipment: ['bodyweight_only'],
      avoidMuscleGroups: ['pecho'],
    }
    expect(isTravelBodyweightMode(profile)).toBe(true)
    const filtered = filterCatalogForProfile(catalog, profile)
    expect(filtered.map((e) => e.name)).not.toContain('Press banca')
    expect(filtered.map((e) => e.name)).not.toContain('Peso muerto')
    const travel = suggestBodyweightSession(catalog, profile)
    expect(travel.length).toBeGreaterThan(0)
    expect(travel.every((e) => ['Sentadilla', 'Dominadas', 'Plancha'].includes(e.name) || e.muscleGroup !== 'pecho')).toBe(
      true,
    )
  })
})

describe('travel mode', () => {
  it('is false when equipment unset or mixed', () => {
    expect(isTravelBodyweightMode(undefined)).toBe(false)
    expect(
      isTravelBodyweightMode({
        displayName: 'x',
        goal: 'hipertrofia',
        onboardingComplete: true,
        createdAt: '',
        equipment: ['full_gym', 'bodyweight_only'],
      }),
    ).toBe(false)
  })
})

describe('RPE load suggestion', () => {
  it('suggests down on high RPE and up on easy session', () => {
    expect(loadSuggestionFromSessionRpe(9)?.direction).toBe('down')
    expect(loadSuggestionFromSessionRpe(6)?.direction).toBe('up')
    expect(loadSuggestionFromSessionRpe(7)?.direction).toBe('hold')
    expect(loadSuggestionFromSessionRpe(undefined)).toBeNull()
  })
})

describe('PR detection', () => {
  const history: GymSession[] = [
    {
      id: 'old',
      date: '2025-01-01',
      exercises: [{ id: 'se1', exerciseId: 'bench', sets: [{ id: 's1', reps: 8, kg: 80 }] }],
    },
  ]

  it('detects e1RM PR', () => {
    const pr = detectSetPersonalRecord({ reps: 6, kg: 90 }, history, 'bench', 'new')
    expect(pr.isPr).toBe(true)
    expect(pr.kind).toBe('e1rm')
  })

  it('does not flag equal or weaker sets', () => {
    expect(detectSetPersonalRecord({ reps: 8, kg: 80 }, history, 'bench', 'new').isPr).toBe(false)
    expect(detectSetPersonalRecord({ reps: 5, kg: 70 }, history, 'bench', 'new').isPr).toBe(false)
  })

  it('first logged set is PR for bodyweight reps', () => {
    expect(detectSetPersonalRecord({ reps: 15, kg: 0 }, [], 'pull', 'new').isPr).toBe(true)
  })

  it('bodyweight reps PR by rep count', () => {
    const bwHistory: GymSession[] = [
      { id: 'h', date: '2025-01-01', exercises: [{ id: 'se', exerciseId: 'pull', sets: [{ id: 's', reps: 10, kg: 0 }] }] },
    ]
    expect(detectSetPersonalRecord({ reps: 12, kg: 0 }, bwHistory, 'pull', 'new').isPr).toBe(true)
    expect(detectSetPersonalRecord({ reps: 8, kg: 0 }, bwHistory, 'pull', 'new').isPr).toBe(false)
  })
})