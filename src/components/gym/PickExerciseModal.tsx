import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import type { Exercise } from '../../lib/types'
import { titleCaseEs } from '../../lib/format'
import { FilterChip, Input, Sheet } from '../ui'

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
    return [...s].sort((a, b) => a.localeCompare(b, 'es'))
  }, [exercises])

  const filtered = exercises.filter((e) => {
    if (group !== 'all' && e.muscleGroup !== group) return false
    if (!q.trim()) return true
    return e.name.toLowerCase().includes(q.trim().toLowerCase())
  })

  const grouped = useMemo(() => {
    const map = new Map<string, Exercise[]>()
    for (const e of filtered) {
      const list = map.get(e.muscleGroup) ?? []
      list.push(e)
      map.set(e.muscleGroup, list)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, 'es'))
  }, [filtered])

  return (
    <Sheet open={true} title="Elegir ejercicio" onClose={onClose}>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <Input className="pl-9" placeholder="Buscar..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <FilterChip active={group === 'all'} onClick={() => setGroup('all')}>
          Todos
        </FilterChip>
        {groups.map((g) => (
          <FilterChip key={g} active={group === g} onClick={() => setGroup(g)}>
            {titleCaseEs(g)}
          </FilterChip>
        ))}
      </div>

      <div className="space-y-4">
        {grouped.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">Sin resultados</p>
        ) : (
          grouped.map(([muscle, items]) => (
            <section key={muscle}>
              <h4 className="sticky top-0 z-10 -mx-1 bg-surface-elevated/95 px-1 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 backdrop-blur-sm">
                {titleCaseEs(muscle)}
              </h4>
              <ul className="space-y-1">
                {items
                  .sort((a, b) => a.name.localeCompare(b.name, 'es'))
                  .map((e) => (
                    <li key={e.id}>
                      <button
                        type="button"
                        className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-slate-800"
                        onClick={() => onPick(e.id)}
                      >
                        <span className="font-medium text-slate-100">{e.name}</span>
                        <span className="text-xs text-slate-500">{titleCaseEs(e.muscleGroup)}</span>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </Sheet>
  )
}