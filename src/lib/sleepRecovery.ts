import type { DailyCheckIn } from './types'

export type RecoveryStatus = 'excellent' | 'good' | 'moderate' | 'low' | 'unknown'

export const RECOVERY_STATUS_LABEL: Record<RecoveryStatus, string> = {
  excellent: 'Muy recuperado',
  good: 'Bien',
  moderate: 'Regular',
  low: 'Fatiga',
  unknown: 'Sin datos',
}

/** Eficiencia de sueño (0–100) cuando hay horas dormidas y en cama. */
export function sleepEfficiencyPercent(
  asleepHours: number | undefined,
  inBedHours: number | undefined,
): number | undefined {
  if (asleepHours == null || inBedHours == null) return undefined
  if (inBedHours <= 0 || asleepHours < 0 || asleepHours > inBedHours) return undefined
  const pct = (asleepHours / inBedHours) * 100
  return Math.round(Math.min(100, Math.max(0, pct)))
}

export interface RecoverySnapshot {
  score?: number
  status: RecoveryStatus
  sleepEfficiency?: number
  flags: string[]
}

/**
 * Puntuación orientativa 0–100 a partir del último check-in con datos de sueño/recuperación.
 */
export function recoveryFromCheckIn(checkIn: Partial<DailyCheckIn> | undefined): RecoverySnapshot {
  if (!checkIn) return { status: 'unknown', flags: [] }

  let points = 0
  let maxPoints = 0
  const flags: string[] = []

  if (checkIn.sleepHours != null) {
    maxPoints += 35
    const sleepScore = Math.min(1, checkIn.sleepHours / 8) * 35
    points += sleepScore
    if (checkIn.sleepHours < 7) flags.push('sleep_short')
  }

  const efficiency = sleepEfficiencyPercent(checkIn.sleepHours, checkIn.sleepInBedHours)
  if (efficiency != null) {
    maxPoints += 15
    points += (efficiency / 100) * 15
    if (efficiency < 85) flags.push('sleep_inefficient')
  }

  if (checkIn.sleepQuality != null) {
    maxPoints += 20
    points += ((checkIn.sleepQuality - 1) / 4) * 20
  }

  if (checkIn.energy != null) {
    maxPoints += 15
    points += ((checkIn.energy - 1) / 4) * 15
    if (checkIn.energy <= 2) flags.push('low_energy')
  }

  if (checkIn.stress != null) {
    maxPoints += 10
    points += ((5 - checkIn.stress) / 4) * 10
    if (checkIn.stress >= 4) flags.push('high_stress')
  }

  if (checkIn.hrvMs != null) {
    maxPoints += 10
    if (checkIn.hrvMs >= 50) points += 10
    else if (checkIn.hrvMs >= 30) points += 6
    else {
      points += 2
      flags.push('low_hrv')
    }
  }

  if (maxPoints === 0) return { status: 'unknown', flags, sleepEfficiency: efficiency }

  const score = Math.round((points / maxPoints) * 100)
  let status: RecoveryStatus = 'moderate'
  if (score >= 80) status = 'excellent'
  else if (score >= 65) status = 'good'
  else if (score >= 45) status = 'moderate'
  else status = 'low'

  return { score, status, sleepEfficiency: efficiency, flags }
}

export function latestRecoveryFromCheckIns(checkIns: DailyCheckIn[]): RecoverySnapshot {
  const sorted = [...checkIns].sort((a, b) => b.date.localeCompare(a.date))
  for (const c of sorted) {
    const snap = recoveryFromCheckIn(c)
    if (snap.status !== 'unknown') return snap
  }
  return { status: 'unknown', flags: [] }
}

export function shouldShowRecoveryAlert(snap: RecoverySnapshot, sleepHours?: number): boolean {
  if (sleepHours != null && sleepHours < 7) return true
  if (snap.flags.includes('low_hrv')) return true
  if (snap.flags.includes('low_energy') && snap.flags.includes('sleep_short')) return true
  if (snap.status === 'low') return true
  return false
}
