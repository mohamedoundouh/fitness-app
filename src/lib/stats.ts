import { format, parseISO, startOfWeek, endOfWeek, eachWeekOfInterval, isWithinInterval } from 'date-fns'
import { es } from 'date-fns/locale'
import type { GymSession, HealthLog } from './types'

export function volumeForSession(session: GymSession): number {
  return session.exercises.reduce((total, se) => {
    const vol = se.sets.reduce((s, set) => s + set.reps * set.kg, 0)
    return total + vol
  }, 0)
}

export function sessionsPerWeek(sessions: GymSession[]): { week: string; count: number }[] {
  if (sessions.length === 0) return []

  const dates = sessions.map((s) => parseISO(s.date)).sort((a, b) => a.getTime() - b.getTime())
  const start = startOfWeek(dates[0]!, { weekStartsOn: 1 })
  const end = endOfWeek(dates[dates.length - 1]!, { weekStartsOn: 1 })

  const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 })

  return weeks.map((weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
    const count = sessions.filter((s) => {
      const d = parseISO(s.date)
      return isWithinInterval(d, { start: weekStart, end: weekEnd })
    }).length
    return {
      week: format(weekStart, "d MMM", { locale: es }),
      count,
    }
  })
}

export function volumePerWeek(sessions: GymSession[]): { week: string; volume: number }[] {
  if (sessions.length === 0) return []

  const dates = sessions.map((s) => parseISO(s.date)).sort((a, b) => a.getTime() - b.getTime())
  const start = startOfWeek(dates[0]!, { weekStartsOn: 1 })
  const end = endOfWeek(dates[dates.length - 1]!, { weekStartsOn: 1 })
  const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 })

  return weeks.map((weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 })
    const volume = sessions
      .filter((s) => isWithinInterval(parseISO(s.date), { start: weekStart, end: weekEnd }))
      .reduce((t, s) => t + volumeForSession(s), 0)
    return {
      week: format(weekStart, "d MMM", { locale: es }),
      volume: Math.round(volume),
    }
  })
}

export function weightSeries(logs: HealthLog[]): { date: string; weight: number }[] {
  return logs
    .filter((l) => l.weightKg != null && l.weightKg > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      date: format(parseISO(l.date), 'd/M', { locale: es }),
      weight: l.weightKg!,
    }))
}

export function macroSeries(logs: HealthLog[]): {
  date: string
  protein?: number
  carbs?: number
  fat?: number
}[] {
  return logs
    .filter((l) => l.protein != null || l.carbs != null || l.fat != null)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((l) => ({
      date: format(parseISO(l.date), 'd/M', { locale: es }),
      protein: l.protein,
      carbs: l.carbs,
      fat: l.fat,
    }))
}

export function todayIso(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function formatDisplayDate(iso: string): string {
  return format(parseISO(iso), "EEEE d MMM yyyy", { locale: es })
}