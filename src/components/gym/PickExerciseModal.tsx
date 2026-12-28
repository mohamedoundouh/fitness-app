import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import type { Exercise } from '../../lib/types'
import { Button, Input } from '../ui'

export function PickExerciseModal({
  exercises,
  onClose,
  onPick,
}: {
  exercises: Exercise[]
  onClose: () => void
  onPick: (exerciseId: string) => void
}) {
  const [q, setQ] = useState('')
  const [group, setGroup] = useState<string | 'all'>('all')

  const groups = useMemo(() => {
    const s = new Set(exercises.map((e) => e.muscleGroup))
    return [...s].sort()
  }, [exercises])

  const filtered = exercises.filter((e) => {
    if (group !== 'all' && e.muscleGroup !== group) return false
    if (!q.trim()) return true
    return e.name.toLowerCase().includes(q.trim().toLowerCase())
  })

  return (
    <ModalLayer onClose={onClose} title="Elegir ejercicio">
      <ModalSearch q={q} setQ={setQ} />
      <ModalFilters groups={groups} group={group} setGroup={setGroup} />
      <ul className="max-h-64 space-y-1 overflow-y-auto">
        {filtered.map((e) => (
          <li key={e.id}>
            <button
              type="button"
              className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left hover:bg-slate-800"
              onClick={() => onPick(e.id)}
            >
              <span className="font-medium text-slate-100">{e.name}</span>
              <span className="text-xs uppercase text-slate-500">{e.muscleGroup}</span>
            </button>
          </li>
        ))}
        {filtered.length === 0 && <p className="py-6 text-center text-sm text-slate-500">Sin resultados</p>}
      </ul>
    </ModalLayer>
  )
}

export function ModalLayer({
  children,
  onClose,
  title,
}: {
  children: React.ReactNode
  onClose: () => void
  title: string
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center" role="dialog">
      <div className="max-h-[85dvh] w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700 bg-surface-elevated shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
          <h3 className="font-semibold text-slate-100">{title}</h3>
          <Button variant="ghost" className="min-h-10 px-2" onClick={onClose} aria-label="Cerrar">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="space-y-3 p-4">{children}</div>
      </div>
    </div>
  )
}

function ModalSearch({ q, setQ }: { q: string; setQ: (v: string) => void }) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      <Input className="pl-9" placeholder="Buscar..." value={q} onChange={(e) => setQ(e.target.value)} />
    </div>
  )
}

function ModalFilters({
  groups,
  group,
  setGroup,
}: {
  groups: string[]
  group: string | 'all'
  setGroup: (g: string | 'all') => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <FilterChip active={group === 'all'} onClick={() => setGroup('all')}>
        Todos
      </FilterChip>
      {groups.map((g) => (
        <FilterChip key={g} active={group === g} onClick={() => setGroup(g)}>
          {g}
        </FilterChip>
      ))}
    </div>
  )
}

function FilterChip({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? 'rounded-full bg-accent px-3 py-1 text-xs font-medium text-slate-950'
          : 'rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-400'
      }
    >
      {children}
    </button>
  )
}