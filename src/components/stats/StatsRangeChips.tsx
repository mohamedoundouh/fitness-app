import type { StatsRange } from '../../lib/stats'
import { FilterChip } from '../ui'

const OPTIONS: { id: StatsRange; label: string }[] = [
  { id: '4w', label: '4 sem' },
  { id: '12w', label: '12 sem' },
  { id: '52w', label: '52 sem' },
]

export function StatsRangeChips({
  value,
  onChange,
}: {
  value: StatsRange
  onChange: (range: StatsRange) => void
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Rango temporal">
      {OPTIONS.map((opt) => (
        <FilterChip key={opt.id} active={value === opt.id} onClick={() => onChange(opt.id)}>
          {opt.label}
        </FilterChip>
      ))}
    </div>
  )
}