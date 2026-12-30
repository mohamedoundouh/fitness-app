import { describe, expect, it } from 'vitest'
import { rechartsThemeTokens } from './chartTheme'
import { chartYAxisDecimalProps, formatChartNumberTick } from './chartAxes'

const darkTokens = rechartsThemeTokens('dark')

describe('formatChartNumberTick', () => {
  it('formats decimals with es-ES locale', () => {
    expect(formatChartNumberTick(1.286)).toMatch(/1,29|1,286/)
  })

  it('formats integers', () => {
    expect(formatChartNumberTick(12)).toBe('12')
  })
})

describe('chartYAxisDecimalProps', () => {
  it('uses wider axis for decimal ticks', () => {
    expect(chartYAxisDecimalProps(darkTokens).width).toBeGreaterThan(48)
  })

  it('tickFormatter matches formatChartNumberTick', () => {
    const out = chartYAxisDecimalProps(darkTokens).tickFormatter?.(2.5)
    expect(out).toBe(formatChartNumberTick(2.5))
  })
})