import { useMemo, useState } from 'react'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useApp } from '../../context/useApp'
import { muscleGroupLabel } from '../../lib/format'
import { Button, IconButton, Input, Label, SectionTitle, Select, Sheet } from '../ui'
import { ConfirmDialog } from '../ConfirmDialog'

export function ExerciseCatalog({ onClose }: { onClose: () => void }) {
  const { data, upsertExercise, deleteExercise, addMuscleGroup, showFlash } = useApp()
  const [name, setName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState(data?.muscleGroups[0] ?? 'pecho')
  const [customGroup, setCustomGroup] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [showCustomGroup, setShowCustomGroup] = useState(false)

  const grouped = useMemo(() => {
    if (!data) return []
    const needle = query.trim().toLowerCase()
    const map = new Map<string, typeof data.exercises>()
    for (const exercise of data.exercises) {
      if (needle && !exercise.name.toLowerCase().includes(needle)) continue
      const list = map.get(exercise.muscleGroup) ?? []
      list.push(exercise)
      map.set(exercise.muscleGroup, list)
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.name.localeCompare(b.name, 'es'))
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, 'es'))
  }, [data, query])

  if (!data) return null

  const save = () => {
    const trimmed = name.trim()
    if (trimmed.length < 2) {
      setFormError('El nombre debe tener al menos 2 caracteres.')
      return
    }
    const duplicate = data.exercises.find(
      (e) => e.name.toLowerCase() === trimmed.toLowerCase() && e.id !== editId,
    )
    if (duplicate) {
      setFormError('Ya existe un ejercicio con ese nombre.')
      return
    }
    const group = customGroup.trim() ? customGroup.trim().toLowerCase() : muscleGroup
    if (!group) {
      setFormError('Elige o escribe un grupo muscular.')
      return
    }
    if (customGroup.trim()) addMuscleGroup(group)
    upsertExercise({ id: editId ?? undefined, name: trimmed, muscleGroup: group })
    showFlash(editId ? 'Ejercicio actualizado' : 'Ejercicio añadido al catálogo')
    setName('')
    setEditId(null)
    setCustomGroup('')
    setShowCustomGroup(false)
    setFormError(null)
  }

  return (
    <>
      <Sheet title="Catálogo de ejercicios" onClose={onClose}>
        <SectionTitle>{editId ? 'Editar ejercicio' : 'Nuevo ejercicio'}</SectionTitle>
        <div className="mt-3 space-y-2">
          <div>
            <Label htmlFor="ex-name">Nombre</Label>
            <Input
              id="ex-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setFormError(null)
              }}
              placeholder="Ej. Jalón al pecho"
            />
          </div>
          <div>
            <Label htmlFor="ex-group">Grupo muscular</Label>
            <Select id="ex-group" value={muscleGroup} onChange={(e) => setMuscleGroup(e.target.value)}>
              {data.muscleGroups.map((g) => (
                <option key={g} value={g}>
                  {muscleGroupLabel(g)}
                </option>
              ))}
            </Select>
          </div>
          {showCustomGroup ? (
            <div>
              <Label htmlFor="ex-custom">Nuevo grupo</Label>
              <Input
                id="ex-custom"
                value={customGroup}
                onChange={(e) => setCustomGroup(e.target.value)}
                placeholder="Nombre del grupo"
              />
            </div>
          ) : (
            <Button variant="ghost" className="w-full text-sm text-slate-300" onClick={() => setShowCustomGroup(true)}>
              + Otro grupo muscular
            </Button>
          )}
          {formError ? (
            <p className="text-sm text-red-400" role="alert">
              {formError}
            </p>
          ) : null}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1" onClick={save}>
              <Plus className="h-4 w-4" />
              {editId ? 'Guardar cambios' : 'Añadir al catálogo'}
            </Button>
            {editId ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setEditId(null)
                  setName('')
                  setCustomGroup('')
                  setShowCustomGroup(false)
                  setFormError(null)
                }}
              >
                Cancelar
              </Button>
            ) : null}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <SectionTitle>Todos los ejercicios</SectionTitle>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
            <Input
              className="pl-10"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar en el catálogo…"
              aria-label="Buscar en el catálogo"
            />
          </div>
        </div>

        {grouped.length === 0 ? (
          <p className="mt-6 text-center text-sm text-slate-400">No hay ejercicios que coincidan.</p>
        ) : (
          <div className="mt-3 space-y-4">
            {grouped.map(([group, list]) => (
              <section key={group}>
                <p className="sticky top-0 z-[5] bg-surface-elevated py-2 text-xs font-semibold tracking-wide text-accent">
                  {muscleGroupLabel(group)}
                </p>
                <ul className="space-y-1">
                  {list.map((e) => (
                    <li
                      key={e.id}
                      className="flex min-h-11 items-center justify-between gap-2 rounded-radius-md border border-slate-800 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-100">{e.name}</p>
                        <p className="text-xs text-accent">{muscleGroupLabel(e.muscleGroup)}</p>
                      </div>
                      <div className="flex shrink-0">
                        <IconButton
                          label={`Editar ${e.name}`}
                          onClick={() => {
                            setEditId(e.id)
                            setName(e.name)
                            setMuscleGroup(e.muscleGroup)
                            setCustomGroup('')
                            setFormError(null)
                          }}
                        >
                          <Pencil className="h-4 w-4" />
                        </IconButton>
                        <IconButton label={`Eliminar ${e.name}`} variant="danger" onClick={() => setDeleteId(e.id)}>
                          <Trash2 className="h-4 w-4" />
                        </IconButton>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Sheet>

      <ConfirmDialog
        open={deleteId != null}
        title="Eliminar ejercicio"
        message="¿Eliminar este ejercicio del catálogo? Las sesiones antiguas pueden mostrar «Ejercicio eliminado»."
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (deleteId) deleteExercise(deleteId)
          showFlash('Ejercicio eliminado')
        }}
        onCancel={() => setDeleteId(null)}
      />
    </>
  )
}
