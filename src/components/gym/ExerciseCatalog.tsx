import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { titleCaseEs } from '../../lib/format'
import type { Exercise } from '../../lib/types'
import { Button, ConfirmDialog, Input, Label, SectionTitle, Sheet } from '../ui'

export function ExerciseCatalog({ onClose }: { onClose: () => void }) {
  const { data, upsertExercise, deleteExercise, addMuscleGroup } = useApp()
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState('')
  const [muscleGroup, setMuscleGroup] = useState(data?.muscleGroups[0] ?? 'pecho')
  const [customGroup, setCustomGroup] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)

  const groupedList = useMemo(() => {
    if (!data) return [] as [string, Exercise[]][]
    const map = new Map<string, Exercise[]>()
    for (const e of data.exercises) {
      const list = map.get(e.muscleGroup) ?? []
      list.push(e)
      map.set(e.muscleGroup, list)
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, 'es'))
  }, [data])

  if (!data) return null

  const save = () => {
    if (!name.trim()) {
      setNameError('Escribe un nombre para el ejercicio.')
      return
    }
    setNameError('')
    const group = customGroup.trim() ? customGroup.trim().toLowerCase() : muscleGroup
    if (customGroup.trim()) addMuscleGroup(group)
    upsertExercise({ id: editId ?? undefined, name: name.trim(), muscleGroup: group })
    setName('')
    setEditId(null)
    setCustomGroup('')
  }

  return (
    <>
      <Sheet open={true} title="Catálogo de ejercicios" onClose={onClose}>
        <SectionTitle>{editId ? 'Editar ejercicio' : 'Nuevo ejercicio'}</SectionTitle>
        <div className="space-y-2">
          <div>
            <Label htmlFor="ex-name">Nombre</Label>
            <Input
              id="ex-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (e.target.value.trim()) setNameError('')
              }}
              placeholder="Ej. Jalón al pecho"
              aria-invalid={!!nameError}
              aria-describedby={nameError ? 'ex-name-error' : undefined}
            />
            {nameError ? (
              <p id="ex-name-error" className="mt-1 text-sm text-red-400" role="alert">
                {nameError}
              </p>
            ) : null}
          </div>
          <div>
            <Label htmlFor="ex-group">Grupo muscular</Label>
            <select
              id="ex-group"
              className="min-h-11 w-full rounded-xl border border-slate-600 bg-slate-900/80 px-3 text-slate-100"
              value={muscleGroup}
              onChange={(e) => setMuscleGroup(e.target.value)}
            >
              {data.muscleGroups.map((g) => (
                <option key={g} value={g}>
                  {titleCaseEs(g)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="ex-custom">Grupo personalizado (opcional)</Label>
            <Input
              id="ex-custom"
              value={customGroup}
              onChange={(e) => setCustomGroup(e.target.value)}
              placeholder="Nuevo grupo muscular"
            />
          </div>
          <Button className="w-full" onClick={save}>
            <Plus className="h-4 w-4" />
            {editId ? 'Guardar cambios' : 'Añadir al catálogo'}
          </Button>
        </div>

        <div className="pt-2">
          <SectionTitle>Todos los ejercicios</SectionTitle>
        </div>
        <div className="space-y-4 pb-2">
          {groupedList.map(([group, items]) => (
            <section key={group}>
              <h4 className="sticky top-0 z-10 -mx-1 bg-surface-elevated/95 px-1 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 backdrop-blur-sm">
                {titleCaseEs(group)}
              </h4>
              <ul className="space-y-1">
                {items
                  .sort((a, b) => a.name.localeCompare(b.name, 'es'))
                  .map((e) => (
                    <li
                      key={e.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 px-3 py-1"
                    >
                      <p className="min-h-11 flex flex-col justify-center py-1">
                        <span className="font-medium text-slate-100">{e.name}</span>
                      </p>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800"
                          aria-label={`Editar ${e.name}`}
                          onClick={() => {
                            setEditId(e.id)
                            setName(e.name)
                            setMuscleGroup(e.muscleGroup)
                            setNameError('')
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-400 hover:text-red-400"
                          aria-label={`Eliminar ${e.name}`}
                          onClick={() => setDeleteTarget({ id: e.id, name: e.name })}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </Sheet>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eliminar ejercicio"
        message={`¿Eliminar «${deleteTarget?.name ?? ''}» del catálogo?`}
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteExercise(deleteTarget.id)
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  )
}