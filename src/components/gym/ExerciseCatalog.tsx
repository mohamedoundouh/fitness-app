import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { Button, Input, Label, SectionTitle } from '../ui'
import { ModalLayer } from './PickExerciseModal'

export function ExerciseCatalog({ onClose }: { onClose: () => void }) {
  const { data, upsertExercise, deleteExercise, addMuscleGroup } = useApp()
  const [name, setName] = useState('')
  const [muscleGroup, setMuscleGroup] = useState(data?.muscleGroups[0] ?? 'pecho')
  const [customGroup, setCustomGroup] = useState('')
  const [editId, setEditId] = useState<string | null>(null)

  if (!data) return null

  const save = () => {
    const group = customGroup.trim() ? customGroup.trim().toLowerCase() : muscleGroup
    if (customGroup.trim()) addMuscleGroup(group)
    if (!name.trim()) return
    upsertExercise({ id: editId ?? undefined, name: name.trim(), muscleGroup: group })
    setName('')
    setEditId(null)
    setCustomGroup('')
  }

  return (
    <ModalLayer onClose={onClose} title="Catálogo de ejercicios">
      <SectionTitle>{editId ? 'Editar ejercicio' : 'Nuevo ejercicio'}</SectionTitle>
      <div className="space-y-2">
        <div>
          <Label htmlFor="ex-name">Nombre</Label>
          <Input id="ex-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej. Jalón al pecho" />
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
                {g}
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
      <ul className="max-h-56 space-y-1 overflow-y-auto">
        {[...data.exercises]
          .sort((a, b) => a.muscleGroup.localeCompare(b.muscleGroup) || a.name.localeCompare(b.name))
          .map((e) => (
            <li
              key={e.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 px-3 py-2"
            >
              <div>
                <p className="font-medium text-slate-100">{e.name}</p>
                <p className="text-xs uppercase text-slate-500">{e.muscleGroup}</p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
                  onClick={() => {
                    setEditId(e.id)
                    setName(e.name)
                    setMuscleGroup(e.muscleGroup)
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="rounded-lg p-2 text-slate-400 hover:text-red-400"
                  onClick={() => {
                    if (confirm('¿Eliminar este ejercicio del catálogo?')) deleteExercise(e.id)
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
      </ul>
    </ModalLayer>
  )
}