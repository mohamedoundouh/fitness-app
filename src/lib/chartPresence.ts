export type ChartPresence = 'empty' | 'single_point' | 'partial_data' | 'full'

export function chartPresenceFromCount(count: number, partial?: boolean): ChartPresence {
  if (count === 0) return 'empty'
  if (count === 1) return 'single_point'
  if (partial) return 'partial_data'
  return 'full'
}
