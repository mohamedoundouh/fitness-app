import type { ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Card, NumericInput } from './ui'

export function QuestionCard({
  question,
  hint,
  children,
}: {
  question: string
  hint?: string
  children: ReactNode
}) {
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-white">{question}</h2>
        {hint ? <p className="mt-1 text-sm text-slate-400">{hint}</p> : null}
      </div>
      {children}
    </Card>
  )
}

export function HeroMetric({
  id,
  label,
  unit,
  value,
  onValueChange,
  mode = 'decimal',
  min,
  max,
  placeholder = '—',
}: {
  id: string
  label: string
  unit: string
  value: number | undefined
  onValueChange: (n: number | undefined) => void
  mode?: 'numeric' | 'decimal'
  min?: number
  max?: number
  placeholder?: string
}) {
  return (
    <div className="rounded-radius-md bg-slate-900/70 px-4 py-5 text-center">
      <label htmlFor={id} className="block text-sm font-medium text-slate-400">
        {label}
      </label>
      <NumericInput
        id={id}
        mode={mode}
        min={min}
        max={max}
        decimals={mode === 'numeric' ? 0 : 2}
        value={value}
        onValueChange={onValueChange}
        placeholder={placeholder}
        className="mt-2 min-h-16 border-0 bg-transparent px-0 text-center text-5xl font-bold tabular-nums tracking-tight text-white placeholder:text-slate-600 focus:ring-0"
        aria-label={`${label} en ${unit}`}
      />
      <p className="mt-1 text-sm font-medium uppercase tracking-wider text-slate-500">{unit}</p>
    </div>
  )
}

export function OptionalChip({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm font-medium transition',
        active ? 'bg-accent text-slate-950' : 'border border-dashed border-slate-600 text-slate-300 hover:border-accent/60',
      )}
    >
      {active ? label : `+ ${label}`}
    </button>
  )
}

export function CompactMetric({
  id,
  label,
  unit,
  value,
  onValueChange,
  mode = 'decimal',
  min,
  max,
}: {
  id: string
  label: string
  unit?: string
  value: number | undefined
  onValueChange: (n: number | undefined) => void
  mode?: 'numeric' | 'decimal'
  min?: number
  max?: number
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-400">
        {label}
        {unit ? <span className="font-normal text-slate-500"> · {unit}</span> : null}
      </label>
      <NumericInput
        id={id}
        mode={mode}
        min={min}
        max={max}
        value={value}
        onValueChange={onValueChange}
        placeholder="—"
        className="text-lg font-semibold tabular-nums"
      />
    </div>
  )
}

export function KpiStrip({ items }: { items: { label: string; value: string; hint?: string }[] }) {
  if (items.length === 0) return null
  const cols =
    items.length >= 4 ? 'grid-cols-2' : items.length === 1 ? 'grid-cols-1' : items.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
  return (
    <div className={cn('grid gap-2', cols)}>
      {items.map((item) => (
        <div key={item.label} className="rounded-radius-md bg-surface-elevated px-2 py-3 text-center">
          <p className="text-lg font-bold tabular-nums text-white">{item.value}</p>
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-500">{item.label}</p>
          {item.hint ? <p className="text-[11px] text-slate-400">{item.hint}</p> : null}
        </div>
      ))}
    </div>
  )
}

export function ScaleChips({
  value,
  onChange,
  options,
  'aria-label': ariaLabel,
}: {
  value?: number
  onChange: (v: number | undefined) => void
  options: { value: number; label: string; hint?: string }[]
  'aria-label'?: string
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={ariaLabel}>
      {options.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            title={opt.hint}
            onClick={() => onChange(active ? undefined : opt.value)}
            className={cn(
              'inline-flex min-h-11 min-w-11 flex-1 items-center justify-center rounded-radius-md px-2 text-sm font-medium transition',
              active
                ? 'bg-accent text-slate-950'
                : 'border border-slate-600 bg-transparent text-slate-200 hover:border-slate-500',
            )}
          >
            <span className="flex flex-col items-center leading-tight">
              <span>{opt.label}</span>
              {opt.hint && opt.label !== opt.hint ? (
                <span className={cn('text-[10px] font-normal', active ? 'text-slate-800' : 'text-slate-500')}>
                  {opt.hint}
                </span>
              ) : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 20,
  step = 1,
  suffix,
  ariaLabel,
}: {
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
  ariaLabel: string
}) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={ariaLabel}>
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-radius-md bg-slate-800 text-xl text-slate-100 hover:bg-slate-700"
        aria-label="Menos"
        onClick={() => onChange(Math.max(min, value - step))}
      >
        −
      </button>
      <p className="min-w-16 flex-1 text-center text-2xl font-bold tabular-nums text-white">
        {value}
        {suffix ? <span className="ml-1 text-sm font-medium text-slate-400">{suffix}</span> : null}
      </p>
      <button
        type="button"
        className="flex h-11 w-11 items-center justify-center rounded-radius-md bg-slate-800 text-xl text-slate-100 hover:bg-slate-700"
        aria-label="Más"
        onClick={() => onChange(Math.min(max, value + step))}
      >
        +
      </button>
    </div>
  )
}
