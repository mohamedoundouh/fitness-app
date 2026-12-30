import { SESSION_RPE, rpeLabel } from '../../lib/checkin'
import { FilterChip } from '../ui'

export function SessionFeel({
  rpe,
  onChange,
}: {
  rpe?: number
  onChange: (rpe: number | undefined) => void
}) {
  const minRpe = SESSION_RPE[0]!.rpe
  const maxRpe = SESSION_RPE[SESSION_RPE.length - 1]!.rpe
  const sliderValue = rpe ?? minRpe

  return (
    <div className="space-y-3 rounded-radius-lg border border-slate-700/50 bg-surface-elevated/95 p-4">
      <p className="text-sm font-semibold text-slate-100">¿Cómo se sintió la sesión?</p>
      <p className="text-xs text-slate-400">RPE orientativo 5–9; puedes dejarlo vacío.</p>

      <RpeSlider
        value={sliderValue}
        min={minRpe}
        max={maxRpe}
        currentRpe={rpe}
        onChange={(v: number) => onChange(v)}
        onClear={() => onChange(undefined)}
      />

      <div className="flex flex-wrap gap-2" role="group" aria-label="Atajos de esfuerzo">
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

function RpeSlider({
  value,
  min,
  max,
  currentRpe,
  onChange,
  onClear,
}: {
  value: number
  min: number
  max: number
  currentRpe?: number
  onChange: (rpe: number) => void
  onClear: () => void
}) {
  return (
    <div className="space-y-2">
      <label htmlFor="session-rpe" className="text-sm font-medium text-slate-300">
        Esfuerzo (RPE {currentRpe ?? '—'})
      </label>
      <input
        id="session-rpe"
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 w-full accent-accent"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={currentRpe ?? undefined}
        aria-valuetext={currentRpe != null ? rpeLabel(currentRpe) : 'Sin valor'}
      />
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>{min}</span>
        <span>{max}</span>
      </div>
      {currentRpe != null ? (
        <button type="button" className="text-sm text-slate-400 underline-offset-2 hover:text-slate-200 hover:underline" onClick={onClear}>
          Quitar RPE
        </button>
      ) : null}
    </div>
  )
}