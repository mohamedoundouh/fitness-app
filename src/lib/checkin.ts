import type { ActivityLevel, DailyCheckIn, Scale5 } from './types'

export const GLASS_ML = 250

export const MOOD_OPTIONS: { value: Scale5; label: string; hint: string }[] = [
  { value: 1, label: '😔', hint: 'Mal' },
  { value: 2, label: '😕', hint: 'Regular' },
  { value: 3, label: '😐', hint: 'Normal' },
  { value: 4, label: '🙂', hint: 'Bien' },
  { value: 5, label: '😄', hint: 'Genial' },
]

export const QUALITY_OPTIONS: { value: Scale5; label: string; hint: string }[] = [
  { value: 1, label: '1', hint: 'Malo' },
  { value: 2, label: '2', hint: 'Regular' },
  { value: 3, label: '3', hint: 'Bien' },
  { value: 4, label: '4', hint: 'Muy bien' },
  { value: 5, label: '5', hint: 'Excelente' },
]

export const ENERGY_OPTIONS: { value: Scale5; label: string; hint: string }[] = [
  { value: 1, label: '1', hint: 'Agotado' },
  { value: 2, label: '2', hint: 'Baja' },
  { value: 3, label: '3', hint: 'Normal' },
  { value: 4, label: '4', hint: 'Alta' },
  { value: 5, label: '5', hint: 'A tope' },
]

export const STRESS_OPTIONS: { value: Scale5; label: string; hint: string }[] = [
  { value: 1, label: '1', hint: 'Nada' },
  { value: 2, label: '2', hint: 'Poco' },
  { value: 3, label: '3', hint: 'Medio' },
  { value: 4, label: '4', hint: 'Alto' },
  { value: 5, label: '5', hint: 'Mucho' },
]

export const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string }[] = [
  { value: 'sedentary', label: 'Sedentario' },
  { value: 'light', label: 'Ligero' },
  { value: 'active', label: 'Activo' },
  { value: 'very_active', label: 'Muy activo' },
]

export const SLEEP_HOUR_CHIPS = [5, 6, 7, 8, 9]
export const WATER_GLASS_CHIPS = [4, 6, 8, 10]

export const SESSION_RPE: { rpe: number; label: string }[] = [
  { rpe: 5, label: 'Fácil' },
  { rpe: 6, label: 'Cómodo' },
  { rpe: 7, label: 'Bien' },
  { rpe: 8, label: 'Duro' },
  { rpe: 9, label: 'Al límite' },
]

export function glassesToMl(glasses: number): number {
  return Math.round(glasses * GLASS_ML)
}

export function mlToGlasses(ml: number): number {
  return Math.round(ml / GLASS_ML)
}

export function mlToLiters(ml: number): number {
  return Math.round((ml / 1000) * 100) / 100
}

export function litersToMl(liters: number): number {
  return Math.round(liters * 1000)
}

export function hasCheckInValues(c: Partial<DailyCheckIn>): boolean {
  if (c.mood != null) return true
  if (c.sleepHours != null) return true
  if (c.sleepQuality != null) return true
  if (c.steps != null) return true
  if (c.activityLevel != null) return true
  if (c.waterMl != null) return true
  if (c.energy != null) return true
  if (c.stress != null) return true
  if (c.restDay === true) return true
  if (c.soreGroups && c.soreGroups.length > 0) return true
  if (c.measures && Object.values(c.measures).some((v) => v != null)) return true
  if (c.sleepInBedHours != null) return true
  if (c.restingHeartRateBpm != null) return true
  if (c.hrvMs != null) return true
  if (c.habits && Object.values(c.habits).some((v) => v != null)) return true
  return false
}

export function moodHint(value?: Scale5): string | undefined {
  return MOOD_OPTIONS.find((o) => o.value === value)?.hint
}

export function activityLabel(level?: ActivityLevel): string | undefined {
  return ACTIVITY_OPTIONS.find((o) => o.value === level)?.label
}

export function rpeLabel(rpe?: number): string | undefined {
  if (rpe == null) return undefined
  const known = SESSION_RPE.find((o) => o.rpe === rpe)
  return known ? `${known.label} · RPE ${rpe}` : `RPE ${rpe}`
}

export function checkInSummary(c: DailyCheckIn): string {
  const parts: string[] = []
  if (c.restDay) parts.push('Descanso')
  const mood = moodHint(c.mood)
  if (mood) parts.push(mood)
  if (c.sleepHours != null) parts.push(`${formatHours(c.sleepHours)} h sueño`)
  if (c.hrvMs != null) parts.push(`HRV ${c.hrvMs} ms`)
  if (c.habits?.breathingMinutes) parts.push(`${c.habits.breathingMinutes} min respiración`)
  if (c.habits?.meditationMinutes) parts.push(`${c.habits.meditationMinutes} min meditación`)
  if (c.energy != null) parts.push(`energía ${c.energy}/5`)
  if (c.stress != null) parts.push(`estrés ${c.stress}/5`)
  if (c.waterMl != null) parts.push(formatWaterShort(c.waterMl))
  if (c.steps != null) parts.push(`${c.steps.toLocaleString('es-ES')} pasos`)
  else if (c.activityLevel) parts.push(activityLabel(c.activityLevel) ?? c.activityLevel)
  if (c.measures?.waistCm != null) parts.push(`cintura ${c.measures.waistCm} cm`)
  if (c.soreGroups?.length) parts.push(`agujetas: ${c.soreGroups.join(', ')}`)
  return parts.length ? parts.join(' · ') : 'Check-in sin detalles'
}

function formatHours(n: number): string {
  return n.toLocaleString('es-ES', { maximumFractionDigits: 1 })
}

/** "X vasos (Y L)" — misma etiqueta que KPIs y gráficos. */
export function formatWaterShort(waterMl: number): string {
  const glasses = mlToGlasses(waterMl)
  const litersText = mlToLiters(waterMl).toLocaleString('es-ES', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
  return `${glasses} vasos (${litersText} L)`
}
