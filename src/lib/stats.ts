import { endOfWeek, format, isWithinInterval, parseISO, startOfWeek, subWeeks } from 'date-fns'
import type { GymSession, HealthLog } from './types'
import { formatAxisDate, formatAxisDateFromWeekStart, formatDisplayDateIntl } from './format'

export type StatsRange = '4w' | '12w' | '52w'

const RANGE_WEEKS: Record<StatsRange, number> = { '4w': 4, '12w': 12, '52w': 52 }

export function rangeCutoffIso(range: StatsRange): string {
  const weeks = RANGE_WEEKS[range]
  return format(subWeeks(new Date(), weeks), 'yyyy-MM-dd')
}

export function filterSessionsByRange(sessions: GymSession[], range: StatsRange): GymSession[] {
  const cutoff = rangeCutoffIso(range)
  return sessions.filter((s) => s.date >= cutoff)
}

export function filterHealthLogsByRange(logs: HealthLog[], range: StatsRange): HealthLog[] {
  const cutoff = rangeCutoffIso(range)
  return logs.filter((l) => l.date >= cutoff)
}

export function volumeForSession(session: GymSession): number {
  return session.exercises.reduce((total, se) => {
    const vol = se.sets.reduce((s, set) => s + set.reps * set.kg, 0)
    return total + vol
  }, 0)
}

function weeksInRange(range: StatsRange): { weekStart: Date; weekEnd: Date }[] {
  const end = endOfWeek(new Date(), { weekStartsOn: 1 })
  const start = startOfWeek(subWeeks(end, RANGE_WEEKS[range] - 1), { weekStartsOn: 1 })
  const result: { weekStart: Date; weekEnd: Date }[] = []
  let cursor = start
  while (cursor <= end) {
    const weekStart = cursor
    const weekEnd = endOfWeek(cursor, { weekStartsOn: 1 })
    result.push({ weekStart, weekEnd })
    cursor = new Date(weekEnd)
    cursor.setDate(cursor.getDate() + 1)
  }
  return result
}

export function sessionsPerWeek(sessions: GymSession[], range: StatsRange = '12w'): { week: string; count: number }[] {
  const filtered = filterSessionsByRange(sessions, range)
  if (filtered.length === 0) return []

  return weeksInRange(range).map(({ weekStart, weekEnd }) => {
    const count = filtered.filter((s) => {
      const d = parseISO(s.date)
      return isWithinInterval(d, { start: weekStart, end: weekEnd })
    }).length
    return {
      week: formatAxisDateFromWeekStart(weekStart),
      count,
    }
  })
}

export function volumePerWeek(sessions: GymSession[], range: StatsRange = '12w'): { week: string; volume: number }[] {
  const filtered = filterSessionsByRange(sessions, range)
  if (filtered.length === 0) return []

  return weeksInRange(range).map(({ weekStart, weekEnd }) => {
    const volume = filtered
      .filter((s) => isWithinInterval(parseISO(s.date), { start: weekStart, end: weekEnd }))
      .reduce((t, s) => t + volumeForSession(s), 0)
    return {
      week: formatAxisDateFromWeekStart(weekStart),
      volume: Math.round(volume),
    }
  })
}

export function weightSeries(logs: HealthLog[], range: StatsRange = '52w'): { date: string; weight: number }[] {
  return filterHealthLogsByRange(logs, range)
    .filter((l) => l.weightKg != null && l.weightKg > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      date: formatAxisDate(l.date),
      weight: l.weightKg!,
    }))
}

export function macroSeries(
  logs: HealthLog[],
  range: StatsRange = '52w',
): {
  date: string
  protein?: number
  carbs?: number
  fat?: number
}[] {
  return filterHealthLogsByRange(logs, range)
    .filter((l) => l.protein != null || l.carbs != null || l.fat != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      date: formatAxisDate(l.date),
      protein: l.protein,
      carbs: l.carbs,
      fat: l.fat,
    }))
}

export type MacroKey = 'protein' | 'carbs' | 'fat'

const MACRO_LABELS: Record<MacroKey, string> = {
  protein: 'Proteína',
  carbs: 'Carbos',
  fat: 'Grasas',
}

export function pendingMacrosInRange(logs: HealthLog[], range: StatsRange): string[] {
  const filtered = filterHealthLogsByRange(logs, range)
  const keys: MacroKey[] = ['protein', 'carbs', 'fat']
  return keys
    .filter((k) => !filtered.some((l) => l[k] != null && l[k]! > 0))
    .map((k) => MACRO_LABELS[k])
}

export function todayIso(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function formatDisplayDate(iso: string): string {
  return formatDisplayDateIntl(iso)
}