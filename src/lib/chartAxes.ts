import type { RechartsThemeTokens } from './chartTheme'

export const CHART_MARGIN = { top: 8, right: 12, left: 4, bottom: 14 } as const

const esAxisNumber = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 })

export function formatChartNumberTick(value: number): string {
  return esAxisNumber.format(value)
}

export function chartXAxisProps(tokens: RechartsThemeTokens) {
  return {
    tick: { fill: tokens.axisFill, fontSize: 11 },
    interval: 'preserveStartEnd' as const,
    tickMargin: 8,
    minTickGap: 28,
  }
}

export function chartYAxisProps(tokens: RechartsThemeTokens) {
  return {
    tick: { fill: tokens.axisFill, fontSize: 11 },
    tickMargin: 6,
    width: 48,
  }
}

export function chartYAxisIntegerProps(tokens: RechartsThemeTokens) {
  return {
    ...chartYAxisProps(tokens),
    allowDecimals: false,
    width: 32,
  }
}

/** Eje Y con decimales (p. ej. g/kg): más ancho para ticks tipo «1,29». */
export function chartYAxisDecimalProps(tokens: RechartsThemeTokens) {
  return {
    ...chartYAxisProps(tokens),
    width: 56,
    tickFormatter: (value: number) => formatChartNumberTick(Number(value)),
  }
}