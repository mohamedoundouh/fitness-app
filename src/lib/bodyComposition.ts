/** Cálculo de grasa corporal con método US Navy (circunferencias). */
import type { MetabolicSex } from './types'

export interface NavyBodyFatInput {
  sex: MetabolicSex
  heightCm: number
  waistCm: number
  neckCm: number
  hipsCm?: number
}

export type NavyBodyFatReason = 'missing' | 'invalid' | 'female_needs_hip'

export interface NavyBodyFatResult {
  percent?: number
  reason?: NavyBodyFatReason
}

const CM_PER_IN = 2.54

function cmToIn(cm: number): number {
  return cm / CM_PER_IN
}

function isFiniteInRange(n: number, min: number, max: number): boolean {
  return Number.isFinite(n) && n >= min && n <= max
}

/**
 * Devuelve % grasa (1 decimal) o `reason` si faltan datos o no son válidos.
 * Fórmulas US Navy; medidas en cm convertidas a pulgadas.
 */
export function navyBodyFatPercent(input: Partial<NavyBodyFatInput>): NavyBodyFatResult {
  const { sex, heightCm, waistCm, neckCm, hipsCm } = input
  if (!sex || heightCm == null || waistCm == null || neckCm == null) {
    return { reason: 'missing' }
  }
  if (
    !isFiniteInRange(heightCm, 100, 250) ||
    !isFiniteInRange(waistCm, 20, 200) ||
    !isFiniteInRange(neckCm, 10, 80)
  ) {
    return { reason: 'invalid' }
  }

  const heightIn = cmToIn(heightCm)
  const neckIn = cmToIn(neckCm)

  if (sex === 'male') {
    const abdomenIn = cmToIn(waistCm)
    const diff = abdomenIn - neckIn
    if (diff <= 0 || heightIn <= 0) return { reason: 'invalid' }
    const raw = 86.01 * Math.log10(diff) - 70.041 * Math.log10(heightIn) + 36.76
    const percent = clampPercent(raw)
    return percent == null ? { reason: 'invalid' } : { percent }
  }

  if (hipsCm == null || !isFiniteInRange(hipsCm, 20, 200)) {
    return { reason: 'female_needs_hip' }
  }
  const waistIn = cmToIn(waistCm)
  const hipIn = cmToIn(hipsCm)
  const sum = waistIn + hipIn - neckIn
  if (sum <= 0 || heightIn <= 0) return { reason: 'invalid' }
  const raw = 163.205 * Math.log10(sum) - 97.684 * Math.log10(heightIn) - 78.387
  const percent = clampPercent(raw)
  return percent == null ? { reason: 'invalid' } : { percent }
}

function clampPercent(n: number): number | undefined {
  if (!Number.isFinite(n)) return undefined
  const clamped = Math.min(75, Math.max(2, n))
  return Math.round(clamped * 10) / 10
}

/** Mejor estimación Navy usando medidas del check-in y perfil de salud. */
export function navyFromCheckInMeasures(
  measures: { waistCm?: number; neckCm?: number; hipsCm?: number } | undefined,
  profile: { heightCm: number; sex?: MetabolicSex },
): NavyBodyFatResult {
  if (!profile.sex) return { reason: 'missing' }
  return navyBodyFatPercent({
    sex: profile.sex,
    heightCm: profile.heightCm,
    waistCm: measures?.waistCm,
    neckCm: measures?.neckCm,
    hipsCm: measures?.hipsCm,
  })
}
