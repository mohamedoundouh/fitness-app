import {
  eachWeekOfInterval,
  endOfWeek,
  format,
  isWithinInterval,
  parseISO,
  startOfWeek,
  subWeeks,
} from 'date-fns'
import { es } from 'date-fns/locale'
import type { DailyCheckIn, GymSession, HealthLog, WorkoutSet } from './types'

export type StatsWeekRange = 4 | 12 | 52

export function volumeForSession(session: GymSession): number {
  return session.exercises.reduce((total, se) => {
    const vol = se.sets.reduce((s, set) => s + set.reps * set.kg, 0)
    return total + vol
  }, 0)
}

export function lastWorkingSets(
  sessions: GymSession[],
  exerciseId: string,
  exceptSessionId?: string,
): Pick<WorkoutSet, 'reps' | 'kg'>[] {
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date))
  for (const session of sorted) {
    if (session.id === exceptSessionId) continue
    const match = [...session.exercises]
      .reverse()
      .find((e) => e.exerciseId === exerciseId && e.sets.length > 0)
    if (match) {
      return match.sets.map((s) => ({ reps: s.reps, kg: s.kg }))
    }
  }
  return []
}

export function formatSetPreview(sets: Pick<WorkoutSet, 'reps' | 'kg'>[]): string {
  return sets
    .map((s) => (s.kg > 0 ? `${s.reps}×${String(s.kg).replace('.', ',')} kg` : `${s.reps} reps`))
    .join(' · ')
}

function weekWindow(maxWeeks: StatsWeekRange) {
  const end = endOfWeek(new Date(), { weekStartsOn: 1 })
  const start = startOfWeek(subWeeks(end, maxWeeks - 1), { weekStartsOn: 1 })
  return { start, end }
}

function filterSessionsByWeeks(sessions: GymSession[], maxWeeks: StatsWeekRange): GymSession[] {
  const { start, end } = weekWindow(maxWeeks)
  return sessions.filter((s) => isWithinInterval(parseISO(s.date), { start, end }))
}

function filterByDateWeeks<T extends { date: string }>(items: T[], maxWeeks: StatsWeekRange): T[] {
  const { start, end } = weekWindow(maxWeeks)
  return items.filter((item) => {
    try {
      return isWithinInterval(parseISO(item.date), { start, end })
    } catch {
      return false
    }
  })
}

function filterLogsByWeeks(logs: HealthLog[], maxWeeks: StatsWeekRange): HealthLog[] {
  return filterByDateWeeks(logs, maxWeeks)
}

export function sessionsPerWeek(
  sessions: GymSession[],
  maxWeeks: StatsWeekRange = 12,
): { week: string; count: number }[] {
  const scoped = filterSessionsByWeeks(sessions, maxWeeks)
  const { start, end } = weekWindow(maxWeeks)
  const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 })

  return weeks.map((weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
    const count = scoped.filter((s) => {
      const d = parseISO(s.date)
      return isWithinInterval(d, { start: weekStart, end: weekEnd })
    }).length
    return {
      week: format(weekStart, maxWeeks === 52 ? 'd/M' : 'd MMM', { locale: es }),
      count,
    }
  })
}

export function volumePerWeek(
  sessions: GymSession[],
  maxWeeks: StatsWeekRange = 12,
): { week: string; volume: number }[] {
  const scoped = filterSessionsByWeeks(sessions, maxWeeks)
  const { start, end } = weekWindow(maxWeeks)
  const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 })

  return weeks.map((weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
    const volume = scoped
      .filter((s) => isWithinInterval(parseISO(s.date), { start: weekStart, end: weekEnd }))
      .reduce((t, s) => t + volumeForSession(s), 0)
    return {
      week: format(weekStart, maxWeeks === 52 ? 'd/M' : 'd MMM', { locale: es }),
      volume: Math.round(volume),
    }
  })
}

export function weightSeries(
  logs: HealthLog[],
  maxWeeks: StatsWeekRange = 12,
): { date: string; weight: number; iso: string }[] {
  return filterLogsByWeeks(logs, maxWeeks)
    .filter((l) => l.weightKg != null && l.weightKg > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      iso: l.date,
      date: format(parseISO(l.date), 'd MMM', { locale: es }),
      weight: l.weightKg!,
    }))
}

export function bodyFatSeries(
  logs: HealthLog[],
  maxWeeks: StatsWeekRange = 12,
): { date: string; bodyFat: number; iso: string }[] {
  return filterLogsByWeeks(logs, maxWeeks)
    .filter((l) => l.bodyFat != null && l.bodyFat > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      iso: l.date,
      date: format(parseISO(l.date), 'd MMM', { locale: es }),
      bodyFat: l.bodyFat!,
    }))
}

export function calorieSeries(
  logs: HealthLog[],
  maxWeeks: StatsWeekRange = 12,
): { date: string; calories: number; iso: string }[] {
  return filterLogsByWeeks(logs, maxWeeks)
    .filter((l) => l.calories != null && l.calories >= 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      iso: l.date,
      date: format(parseISO(l.date), 'd MMM', { locale: es }),
      calories: l.calories!,
    }))
}

export function macroSeries(
  logs: HealthLog[],
  maxWeeks: StatsWeekRange = 12,
): {
  date: string
  iso: string
  protein?: number
  carbs?: number
  fat?: number
}[] {
  return filterLogsByWeeks(logs, maxWeeks)
    .filter((l) => l.protein != null || l.carbs != null || l.fat != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      iso: l.date,
      date: format(parseISO(l.date), 'd MMM', { locale: es }),
      protein: l.protein,
      carbs: l.carbs,
      fat: l.fat,
    }))
}

export function missingMacroLabels(
  macros: { protein?: number; carbs?: number; fat?: number }[],
): string[] {
  const missing: string[] = []
  if (!macros.some((m) => m.protein != null)) missing.push('proteína')
  if (!macros.some((m) => m.carbs != null)) missing.push('carbos')
  if (!macros.some((m) => m.fat != null)) missing.push('grasas')
  const incompleteDays = macros.filter(
    (m) => [m.protein, m.carbs, m.fat].some((x) => x == null) && [m.protein, m.carbs, m.fat].some((x) => x != null),
  ).length
  if (incompleteDays > 0 && missing.length === 0) {
    return [`${incompleteDays} día${incompleteDays === 1 ? '' : 's'} con macros incompletos`]
  }
  return missing
}

export function todayIso(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function formatDisplayDate(iso: string): string {
  return format(parseISO(iso), 'EEEE d MMM yyyy', { locale: es })
}

export function formatTooltipDate(iso: string): string {
  return format(parseISO(iso), "EEEE, d 'de' MMMM yyyy", { locale: es })
}

export const STATS_RANGE_LABELS: Record<StatsWeekRange, string> = {
  4: '4 semanas',
  12: '12 semanas',
  52: '52 semanas',
}

export const chartTooltipStyle = {
  background: '#1e293b',
  border: '1px solid #475569',
  borderRadius: 12,
  color: '#e2e8f0',
} as const

export function axisTickInterval(range: StatsWeekRange): number | 'preserveStartEnd' {
  if (range === 52) return 7
  if (range === 12) return 1
  return 0
}

function datedPoint(iso: string, extra: Record<string, number | undefined>) {
  return {
    iso,
    date: format(parseISO(iso), 'd MMM', { locale: es }),
    ...extra,
  }
}

export function sleepSeries(
  logs: DailyCheckIn[],
  maxWeeks: StatsWeekRange = 12,
): { date: string; iso: string; sleep: number }[] {
  return filterByDateWeeks(logs, maxWeeks)
    .filter((l): l is DailyCheckIn & { sleepHours: number } => l.sleepHours != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      iso: l.date,
      date: format(parseISO(l.date), 'd MMM', { locale: es }),
      sleep: l.sleepHours,
    }))
}

export function waterSeries(logs: DailyCheckIn[], maxWeeks: StatsWeekRange = 12) {
  return filterByDateWeeks(logs, maxWeeks)
    .filter((l) => l.waterMl != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => datedPoint(l.date, { glasses: Math.round((l.waterMl ?? 0) / 250) }))
}

export function stepsSeries(logs: DailyCheckIn[], maxWeeks: StatsWeekRange = 12) {
  return filterByDateWeeks(logs, maxWeeks)
    .filter((l) => l.steps != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => datedPoint(l.date, { steps: l.steps }))
}

export function waistSeries(logs: DailyCheckIn[], maxWeeks: StatsWeekRange = 12) {
  return filterByDateWeeks(logs, maxWeeks)
    .filter((l) => l.measures?.waistCm != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => datedPoint(l.date, { waist: l.measures!.waistCm }))
}

export function wellnessSeries(logs: DailyCheckIn[], maxWeeks: StatsWeekRange = 12) {
  return filterByDateWeeks(logs, maxWeeks)
    .filter((l) => l.mood != null || l.energy != null || l.stress != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      iso: l.date,
      date: format(parseISO(l.date), 'd MMM', { locale: es }),
      mood: l.mood,
      energy: l.energy,
      stress: l.stress,
    }))
}

export function proteinPerKgSeries(
  logs: HealthLog[],
  weightFallback: number | undefined,
  maxWeeks: StatsWeekRange = 12,
): { date: string; iso: string; gKg: number }[] {
  const scoped = filterLogsByWeeks(logs, maxWeeks)
  const lastWeightByDate = [...logs]
    .filter((l) => l.weightKg != null)
    .sort((a, b) => a.date.localeCompare(b.date))
  return scoped
    .filter((l) => l.protein != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => {
      const w =
        l.weightKg ??
        [...lastWeightByDate].reverse().find((x) => x.date <= l.date)?.weightKg ??
        weightFallback
      if (w == null || w <= 0 || l.protein == null) return null
      return {
        iso: l.date,
        date: format(parseISO(l.date), 'd MMM', { locale: es }),
        gKg: Math.round((l.protein / w) * 100) / 100,
      }
    })
    .filter((x): x is { date: string; iso: string; gKg: number } => x != null)
}

export function average(values: number[]): number | undefined {
  if (values.length === 0) return undefined
  return values.reduce((a, b) => a + b, 0) / values.length
}
