import { describe, expect, it } from 'vitest'
import {
  estimateCardioCaloriesMet,
  heartRateKarvonenZone,
  karvonenTargetHeartRate,
  paceMinutesPerKm,
} from './cardio'

describe('cardio pace and calories', () => {
  it('computes min/km pace', () => {
    expect(paceMinutesPerKm(30, 5)).toBe(6)
    expect(paceMinutesPerKm(0, 5)).toBeNull()
  })

  it('estimates MET calories', () => {
    expect(estimateCardioCaloriesMet(8, 30, 75)).toBe(300)
  })
})

describe('Karvonen zones', () => {
  const rest = 60
  const max = 180

  it('targets heart rate at intensity', () => {
    expect(karvonenTargetHeartRate(0.7, rest, max)).toBe(60 + Math.round(120 * 0.7))
  })

  it('maps zone boundaries', () => {
    expect(heartRateKarvonenZone(126, rest, max)).toBe(1)
    expect(heartRateKarvonenZone(138, rest, max)).toBe(2)
    expect(heartRateKarvonenZone(150, rest, max)).toBe(3)
    expect(heartRateKarvonenZone(162, rest, max)).toBe(4)
    expect(heartRateKarvonenZone(174, rest, max)).toBe(5)
  })
})