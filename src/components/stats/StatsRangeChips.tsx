import { STATS_RANGE_LABELS, type StatsWeekRange } from '../../lib/stats'
import { FilterChip } from '../ui'

const OPTIONS: StatsWeekRange[] = [4, 12, 52]

export function StatsRangeChips({
  value,
  onChange,
}: {
  value: StatsWeekRange
  onChange: (range: StatsWeekRange) => void
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Rango temporal">
      {OPTIONS.map((weeks) => (
        <FilterChip key={weeks} active={value === weeks} onClick={() => onChange(weeks)}>
          {STATS_RANGE_LABELS[weeks]}
        </FilterChip>
      ))}
    </div>
  )
}