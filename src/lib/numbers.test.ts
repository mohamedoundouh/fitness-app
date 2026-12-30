import { describe, expect, it } from 'vitest'
import { bmiValue, clamp, parseLocaleNumber, roundTo } from './numbers'

describe('parseLocaleNumber', () => {
  it('accepts comma decimals', () => {
    expect(parseLocaleNumber('12,5')).toBe(12.5)
  })

  it('accepts dot decimals', () => {
    expect(parseLocaleNumber('  12.5 ')).toBe(12.5)
  })

  it('returns undefined for empty or invalid', () => {
    expect(parseLocaleNumber('')).toBeUndefined()
    expect(parseLocaleNumber('abc')).toBeUndefined()
  })
})

describe('clamp and roundTo', () => {
  it('clamps within range', () => {
    expect(clamp(5, 0, 3)).toBe(3)
  })

  it('rounds decimals', () => {
    expect(roundTo(1.286, 2)).toBe(1.29)
  })
})

describe('bmiValue', () => {
  it('computes BMI for valid input', () => {
    const bmi = bmiValue(80, 180)
    expect(bmi).toBeCloseTo(24.69, 2)
  })
})