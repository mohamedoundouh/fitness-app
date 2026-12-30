import { describe, expect, it } from 'vitest'
import {
  bestEstimatedOneRmFromSets,
  estimateOneRepMaxEpley,
  formatEstimatedOneRm,
} from './strength'

describe('estimateOneRepMaxEpley', () => {
  it('returns null for invalid weight or reps', () => {
    expect(estimateOneRepMaxEpley(0, 5)).toBeNull()
    expect(estimateOneRepMaxEpley(100, null)).toBeNull()
    expect(estimateOneRepMaxEpley(100, -1)).toBeNull()
  })

  it('returns weight when reps <= 1', () => {
    expect(estimateOneRepMaxEpley(100, 1)).toBe(100)
    expect(estimateOneRepMaxEpley(80, 0)).toBe(80)
  })

  it('applies Epley for reps > 1', () => {
    expect(estimateOneRepMaxEpley(100, 10)).toBeCloseTo(100 * (1 + 10 / 30), 5)
  })

  it('picks best e1RM across sets', () => {
    const best = bestEstimatedOneRmFromSets([
      { reps: 10, kg: 50 },
      { reps: 5, kg: 80 },
    ])
    expect(best).toBeCloseTo(80 * (1 + 5 / 30), 4)
  })

  it('formats e1RM for display', () => {
    expect(formatEstimatedOneRm(92.5)).toContain('92,5')
  })
})