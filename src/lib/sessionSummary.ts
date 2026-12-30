import {
  defaultMetForCardio,
  estimateCardioCaloriesMet,
  formatPace,
  formatSpeedKmh,
  heartRateKarvonenZone,
  karvonenZoneLabel,
  paceMinutesPerKm,
} from './cardio'
import type { CardioBlock, GymSession, UserProfile } from './types'
import { bestEstimatedOneRmFromSets } from './strength'

export function sessionBestEstimatedOneRm(session: GymSession): number | null {
  let best: number | null = null
  for (const se of session.exercises) {
    if (se.category === 'cardio' || se.category === 'mobility') continue
    const row = bestEstimatedOneRmFromSets(se.sets)
    if (row != null && (best == null || row > best)) best = row
  }
  return best
}

export function describeCardioBlock(
  block: CardioBlock,
  weightKg: number | undefined,
  profile: UserProfile | undefined,
): string {
  const parts: string[] = []
  if (block.label) parts.push(block.label)
  parts.push(`${block.durationMinutes} min`)
  if (block.distanceKm != null && block.distanceKm > 0) {
    const pace = paceMinutesPerKm(block.durationMinutes, block.distanceKm)
    const speed = formatSpeedKmh(block.durationMinutes, block.distanceKm)
    if (pace != null) parts.push(formatPace(pace))
    if (speed) parts.push(speed)
  }
  if (block.avgHeartRateBpm != null) {
    parts.push(`${block.avgHeartRateBpm} lpm media`)
    if (profile?.restingHeartRateBpm && profile.maxHeartRateBpm) {
      const zone = heartRateKarvonenZone(
        block.avgHeartRateBpm,
        profile.restingHeartRateBpm,
        profile.maxHeartRateBpm,
      )
      if (zone != null) parts.push(karvonenZoneLabel(zone))
    }
  }
  const met = defaultMetForCardio(block.durationMinutes, block.distanceKm)
  const kcal =
    weightKg != null ? estimateCardioCaloriesMet(met, block.durationMinutes, weightKg) : null
  if (kcal != null) parts.push(`~${kcal} kcal`)
  return parts.join(' · ')
}

export function sessionActivityHint(session: GymSession): string | null {
  const cardio = session.blocks?.filter((b) => b.kind === 'cardio').length ?? 0
  const mobility = session.blocks?.filter((b) => b.kind === 'mobility').length ?? 0
  const bits: string[] = []
  if (cardio > 0) bits.push(`${cardio} cardio`)
  if (mobility > 0) bits.push(`${mobility} movilidad`)
  return bits.length ? bits.join(' · ') : null
}