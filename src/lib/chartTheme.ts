import type { ResolvedColorTheme } from './theme'

export interface RechartsThemeTokens {
  gridStroke: string
  axisFill: string
  tooltipContentStyle: {
    background: string
    border: string
    borderRadius: number
    color: string
  }
  tooltipLabelColor: string
}

const DARK: RechartsThemeTokens = {
  gridStroke: '#334155',
  axisFill: '#94a3b8',
  tooltipContentStyle: {
    background: '#1e293b',
    border: '1px solid #475569',
    borderRadius: 12,
    color: '#e2e8f0',
  },
  tooltipLabelColor: '#e2e8f0',
}

const LIGHT: RechartsThemeTokens = {
  gridStroke: '#cbd5e1',
  axisFill: '#475569',
  tooltipContentStyle: {
    background: '#ffffff',
    border: '1px solid #94a3b8',
    borderRadius: 12,
    color: '#0f172a',
  },
  tooltipLabelColor: '#0f172a',
}

export function rechartsThemeTokens(resolved: ResolvedColorTheme): RechartsThemeTokens {
  return resolved === 'light' ? LIGHT : DARK
}