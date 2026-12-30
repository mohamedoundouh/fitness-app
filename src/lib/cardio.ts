/** Ritmo en minutos por kilómetro; null si faltan datos válidos. */
export function paceMinutesPerKm(
  durationMinutes: number | null | undefined,
  distanceKm: number | null | undefined,
): number | null {
  if (
    durationMinutes == null ||
    distanceKm == null ||
    !Number.isFinite(durationMinutes) ||
    !Number.isFinite(distanceKm) ||
    durationMinutes <= 0 ||
    distanceKm <= 0
  ) {
    return null
  }
  return durationMinutes / distanceKm
}

export function formatPace(minPerKm: number): string {
  const totalSec = Math.round(minPerKm * 60)
  const min = Math.floor(totalSec / 60)
  const sec = totalSec % 60
  return `${min}:${String(sec).padStart(2, '0')} min/km`
}

export function formatSpeedKmh(durationMinutes: number, distanceKm: number): string | null {
  if (durationMinutes <= 0 || distanceKm <= 0) return null
  const kmh = distanceKm / (durationMinutes / 60)
  const rounded = Math.round(kmh * 10) / 10
  return `${String(rounded).replace('.', ',')} km/h`
}

/** Calorías ≈ MET × peso (kg) × horas (formula habitual de actividad). */
export function estimateCardioCaloriesMet(
  met: number,
  durationMinutes: number,
  weightKg: number,
): number | null {
  if (!Number.isFinite(met) || met <= 0) return null
  if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) return null
  if (!Number.isFinite(weightKg) || weightKg <= 0) return null
  const hours = durationMinutes / 60
  return Math.round(met * weightKg * hours)
}

/** MET por defecto según intensidad declarada (sin GPS). */
export function defaultMetForCardio(durationMinutes: number, distanceKm?: number): number {
  if (distanceKm != null && distanceKm > 0 && durationMinutes > 0) {
    const kmh = distanceKm / (durationMinutes / 60)
    if (kmh >= 10) return 9.8
    if (kmh >= 7) return 7.0
    return 5.0
  }
  return 6.0
}

export type KarvonenZone = 1 | 2 | 3 | 4 | 5

const ZONE_BOUNDS: { zone: KarvonenZone; minPct: number; maxPct: number }[] = [
  { zone: 1, minPct: 0.5, maxPct: 0.6 },
  { zone: 2, minPct: 0.6, maxPct: 0.7 },
  { zone: 3, minPct: 0.7, maxPct: 0.8 },
  { zone: 4, minPct: 0.8, maxPct: 0.9 },
  { zone: 5, minPct: 0.9, maxPct: 1.0 },
]

/** FC objetivo con intensidad fraccional 0–1 (método Karvonen). */
export function karvonenTargetHeartRate(
  intensityFraction: number,
  restingHrBpm: number,
  maxHrBpm: number,
): number | null {
  if (!Number.isFinite(intensityFraction) || intensityFraction < 0 || intensityFraction > 1) return null
  if (!Number.isFinite(restingHrBpm) || !Number.isFinite(maxHrBpm)) return null
  if (maxHrBpm <= restingHrBpm + 5) return null
  const hrr = maxHrBpm - restingHrBpm
  return Math.round(restingHrBpm + hrr * intensityFraction)
}

/** Zona 1–5 a partir de FC observada y reserva (Karvonen). */
export function heartRateKarvonenZone(
  hrBpm: number,
  restingHrBpm: number,
  maxHrBpm: number,
): KarvonenZone | null {
  if (!Number.isFinite(hrBpm) || hrBpm <= 0) return null
  if (!Number.isFinite(restingHrBpm) || !Number.isFinite(maxHrBpm)) return null
  if (maxHrBpm <= restingHrBpm + 5) return null
  const hrr = maxHrBpm - restingHrBpm
  const intensity = (hrBpm - restingHrBpm) / hrr
  if (intensity < ZONE_BOUNDS[0]!.minPct) return null
  if (intensity >= ZONE_BOUNDS[4]!.maxPct) return 5
  for (const bound of ZONE_BOUNDS) {
    if (intensity >= bound.minPct && intensity < bound.maxPct) return bound.zone
    if (bound.zone === 5 && intensity >= bound.minPct && intensity <= bound.maxPct) return bound.zone
  }
  return null
}

export function karvonenZoneLabel(zone: KarvonenZone): string {
  const labels: Record<KarvonenZone, string> = {
    1: 'Z1 recuperación',
    2: 'Z2 aeróbico',
    3: 'Z3 tempo',
    4: 'Z4 umbral',
    5: 'Z5 máximo',
  }
  return labels[zone]
}