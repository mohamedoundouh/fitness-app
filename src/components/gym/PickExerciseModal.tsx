import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import type { Exercise } from '../../lib/types'
import { muscleGroupLabel } from '../../lib/format'
import { FilterChip, Input, Sheet } from '../ui'

export function PickExerciseModal({
  exercises,
  onClose,
  onPick,
  preferredGroup,
}: {
  exercises: Exercise[]
  onClose: () => void
  onPick: (exerciseId: string) => void
  preferredGroup?: string
}) {
  const [q, setQ] = useState('')
  const [group, setGroup] = useState<string | 'all'>(preferredGroup ?? 'all')

  const grouped = useMemo(() => {
    const map = new Map<string, Exercise[]>()
    for (const e of exercises) {
      const list = map.get(e.muscleGroup) ?? []
      list.push(e)
      map.set(e.muscleGroup, list)
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, 'es'))
  }, [exercises])

  const groups = useMemo(() => grouped.map(([g]) => g), [grouped])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const match = (e: Exercise) => !needle || e.name.toLowerCase().includes(needle)
    if (group === 'all') {
      return grouped
        .map(([g, list]) => [g, list.filter(match)] as const)
        .filter(([, list]) => list.length > 0)
    }
    const list = exercises.filter((e) => e.muscleGroup === group && match(e)).sort((a, b) => a.name.localeCompare(b.name, 'es'))
    return list.length ? ([[group, list]] as const) : []
  }, [group, grouped, exercises, q])

  return (
    <Sheet title="Elegir ejercicio" onClose={onClose}>
      <div className="sticky top-0 z-10 -mx-4 space-y-3 border-b border-slate-800 bg-surface-elevated px-4 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
          <Input
            className="pl-10"
            placeholder="Buscar por nombre…"
            aria-label="Buscar ejercicio"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div
          className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filtrar por grupo muscular"
        >
          <FilterChip active={group === 'all'} onClick={() => setGroup('all')}>
            Todos
          </FilterChip>
          {groups.map((g) => (
            <FilterChip key={g} active={group === g} onClick={() => setGroup(g)}>
              {muscleGroupLabel(g)}
            </FilterChip>
          ))}
        </div>
      </div>

      <ExercisePickerList filtered={filtered} onPick={onPick} />
    </Sheet>
  )
}

function ExercisePickerList({
  filtered,
  onPick,
}: {
  filtered: readonly (readonly [string, Exercise[]])[]
  onPick: (id: string) => void
}) {
  if (filtered.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-slate-400">
        Sin resultados. Prueba otro filtro o crea un ejercicio en el catálogo.
      </p>
    )
  }

  return (
    <ul className="mt-3 space-y-4">
      {filtered.map(([group, list]) => (
        <li key={group}>
          <p className="sticky top-0 z-[5] bg-surface-elevated py-2 text-xs font-semibold tracking-wide text-accent">
            {muscleGroupLabel(group)}
          </p>
          <ul className="space-y-1">
            {list.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-radius-md px-3 py-2 text-left transition hover:bg-slate-800 active:bg-slate-700"
                  onClick={() => onPick(e.id)}
                >
                  <span className="font-medium text-slate-100">{e.name}</span>
                  <span className="text-xs text-slate-400">{muscleGroupLabel(e.muscleGroup)}</span>
                </button>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  )
}
