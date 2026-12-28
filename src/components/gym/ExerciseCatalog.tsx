import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { muscleGroupLabel } from '../../lib/format'
import { Button, IconButton, Input, Label, SectionTitle, Sheet } from '../ui'
import { ConfirmDialog } from '../ConfirmDialog'

export function ExerciseCatalog({ onClose }: { onClose: () => void }) {
  const { data, upsertExercise, deleteExercise, addMuscleGroup, showFlash } = useApp()
  const [name, setName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState(data?.muscleGroups[0] ?? 'pecho')
  const [customGroup, setCustomGroup] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  const sorted = useMemo(() => {
    if (!data) return []
    return [...data.exercises].sort(
      (a, b) => a.muscleGroup.localeCompare(b.muscleGroup, 'es') || a.name.localeCompare(b.name, 'es'),
    )
  }, [data])

  if (!data) return null

  const save = () => {
    const trimmed = name.trim()
    if (trimmed.length < 2) {
      setFormError('El nombre debe tener al menos 2 caracteres.')
      return
    }
    const group = customGroup.trim() ? customGroup.trim().toLowerCase() : muscleGroup
    if (customGroup.trim()) addMuscleGroup(group)
    upsertExercise({ id: editId ?? undefined, name: trimmed, muscleGroup: group })
    showFlash(editId ? 'Ejercicio actualizado' : 'Ejercicio añadido al catálogo')
    setName('')
    setEditId(null)
    setCustomGroup('')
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
          <select
            id="ex-group"
            className="min-h-11 w-full rounded-radius-md border border-slate-600 bg-slate-900/80 px-3 text-slate-100"
            value={muscleGroup}
            onChange={(e) => setMuscleGroup(e.target.value)}
          >
            {data.muscleGroups.map((g) => (
              <option key={g} value={g}>
                {muscleGroupLabel(g)}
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
        {formError ? <p className="text-sm text-red-400">{formError}</p> : null}
        <Button className="w-full" onClick={save}>
          <Plus className="h-4 w-4" />
          {editId ? 'Guardar cambios' : 'Añadir al catálogo'}
        </Button>
      </div>

      <div className="mt-6">
        <SectionTitle>Todos los ejercicios</SectionTitle>
      </div>
      <ul className="mt-2 space-y-1">
        {sorted.map((e) => (
          <li
            key={e.id}
            className="flex items-center justify-between gap-2 rounded-radius-md border border-slate-800 px-3 py-2"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-100">{e.name}</p>
              <p className="text-xs text-accent">{muscleGroupLabel(e.muscleGroup)}</p>
            </div>
            <div className="flex shrink-0 gap-0">
              <IconButton
                label="Editar ejercicio"
                onClick={() => {
                  setEditId(e.id)
                  setName(e.name)
                  setMuscleGroup(e.muscleGroup)
                  setFormError(null)
                }}
              >
                <Pencil className="h-4 w-4" />
              </IconButton>
              <IconButton label="Eliminar ejercicio" variant="danger" onClick={() => setDeleteId(e.id)}>
                <Trash2 className="h-4 w-4" />
              </IconButton>
            </div>
          </li>
        ))}
      </ul>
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