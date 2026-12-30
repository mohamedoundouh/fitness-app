export const CHART_MARGIN = { top: 8, right: 12, left: 4, bottom: 14 } as const

const esAxisNumber = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 2 })

export function formatChartNumberTick(value: number): string {
  return esAxisNumber.format(value)
}

export const chartXAxisProps = {
  tick: { fill: '#94a3b8', fontSize: 11 },
  interval: 'preserveStartEnd' as const,
  tickMargin: 8,
  minTickGap: 28,
}

export const chartYAxisProps = {
  tick: { fill: '#94a3b8', fontSize: 11 },
  tickMargin: 6,
  width: 48,
}

export const chartYAxisIntegerProps = {
  ...chartYAxisProps,
  allowDecimals: false,
  width: 32,
}

/** Eje Y con decimales (p. ej. g/kg): más ancho para ticks tipo «1,29». */
export const chartYAxisDecimalProps = {
  ...chartYAxisProps,
  width: 56,
  tickFormatter: (value: number) => formatChartNumberTick(Number(value)),
}