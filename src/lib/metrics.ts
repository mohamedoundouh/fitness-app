import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { formatWaterShort } from './checkin'
import type { DailyCheckIn, HealthLog } from './types'
import { todayIso } from './stats'

const shortDateFormatter = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' })

export function sortByDateDesc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date))
}

export function latestHealthLogWithWeight(healthLogs: HealthLog[]): HealthLog | undefined {
  return sortByDateDesc(healthLogs).find((l) => l.weightKg != null && l.weightKg > 0)
}

export function latestWeightPair(
  healthLogs: HealthLog[],
): { current: HealthLog; previous?: HealthLog } | undefined {
  const withWeight = sortByDateDesc(healthLogs).filter((l) => l.weightKg != null && l.weightKg > 0)
  if (withWeight.length === 0) return undefined
  return { current: withWeight[0]!, previous: withWeight[1] }
}

export function healthLogForDate(healthLogs: HealthLog[], date: string): HealthLog | undefined {
  return healthLogs.find((l) => l.date === date)
}

export function checkInForDate(checkIns: DailyCheckIn[], date: string): DailyCheckIn | undefined {
  return checkIns.find((c) => c.date === date)
}

export function latestCheckInWith<T extends keyof DailyCheckIn>(
  checkIns: DailyCheckIn[],
  field: T,
): DailyCheckIn | undefined {
  return sortByDateDesc(checkIns).find((c) => c[field] != null)
}

export function latestHealthLogWith<T extends keyof HealthLog>(
  healthLogs: HealthLog[],
  field: T,
): HealthLog | undefined {
  return sortByDateDesc(healthLogs).find((l) => l[field] != null)
}

export { formatWaterShort as formatWaterLabel }

/** Hint para KPIs cuando el dato no es de hoy (fecha corta es-ES). */
export function kpiDataDateHint(iso: string | undefined, today = todayIso()): string | undefined {
  if (!iso || iso === today) return undefined
  try {
    return shortDateFormatter.format(parseISO(iso))
  } catch {
    return iso
  }
}

export function kpiHintWithDate(fallbackHint: string, iso: string | undefined, today = todayIso()): string {
  return kpiDataDateHint(iso, today) ?? fallbackHint
}

function formatWeightDeltaKg(deltaKg: number): string {
  return `${deltaKg > 0 ? '+' : ''}${deltaKg.toLocaleString('es-ES', { maximumFractionDigits: 1 })} kg`
}

export type KpiWeightHintOptions = {
  date: string
  today?: string
  deltaKg?: number
  /** Valor ya formateado (p. ej. `formatBmi`). */
  bmi?: string
  /** Si el dato es de hoy y no hay Δ ni IMC (p. ej. «en Salud» o «último»). */
  fallbackWhenToday?: string
  /** Aclaración cuando el último peso no cae en el rango del gráfico (Stats). */
  outsideRangeNote?: string
}

/** Hint del KPI de peso: fecha corta + Δ o IMC cuando el dato no es de hoy. */
export function kpiWeightHint(options: KpiWeightHintOptions): string {
  const today = options.today ?? todayIso()
  const isToday = options.date === today
  const fallback = options.fallbackWhenToday ?? 'en Salud'

  const metricCore =
    options.deltaKg != null
      ? formatWeightDeltaKg(options.deltaKg)
      : options.bmi
        ? `IMC ${options.bmi}`
        : fallback

  if (isToday) {
    return options.outsideRangeNote ? `${metricCore} · ${options.outsideRangeNote}` : metricCore
  }

  const dateHint = kpiDataDateHint(options.date, today)
  if (!dateHint) return metricCore

  const withMetric =
    options.deltaKg != null
      ? `${dateHint} · ${formatWeightDeltaKg(options.deltaKg)}`
      : options.bmi
        ? `${dateHint} · IMC ${options.bmi}`
        : dateHint

  return options.outsideRangeNote ? `${withMetric} · ${options.outsideRangeNote}` : withMetric
}

export function formatChartMonthDay(iso: string): string {
  return format(parseISO(iso), 'd MMM', { locale: es })
}