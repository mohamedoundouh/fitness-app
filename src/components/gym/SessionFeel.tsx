import { SESSION_RPE, rpeLabel } from '../../lib/checkin'
import { FilterChip } from '../ui'

export function SessionFeel({
  rpe,
  onChange,
}: {
  rpe?: number
  onChange: (rpe: number | undefined) => void
}) {
  return (
    <div className="space-y-2 rounded-radius-lg border border-slate-700/50 bg-surface-elevated/95 p-4">
      <p className="text-sm font-semibold text-slate-100">¿Cómo se sintió la sesión?</p>
      <p className="text-xs text-slate-400">Un toque. RPE orientativo 5–9; puedes dejarlo vacío.</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Esfuerzo de la sesión">
        {SESSION_RPE.map((opt) => (
          <FilterChip
            key={opt.rpe}
            active={rpe === opt.rpe}
            onClick={() => onChange(rpe === opt.rpe ? undefined : opt.rpe)}
          >
            {opt.label}
          </FilterChip>
        ))}
      </div>
      {rpe != null ? <p className="text-xs text-slate-500">{rpeLabel(rpe)}</p> : null}
    </div>
  )
}
