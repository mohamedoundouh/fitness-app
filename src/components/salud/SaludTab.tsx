import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatDisplayDate, todayIso } from '../../lib/stats'
import type { HealthLog } from '../../lib/types'
import { Button, Card, EmptyState, Input, Label, SectionTitle } from '../ui'

const emptyForm = (): Omit<HealthLog, 'id'> => ({
  date: todayIso(),
  weightKg: undefined,
  bodyFat: undefined,
  calories: undefined,
  protein: undefined,
  carbs: undefined,
  fat: undefined,
})

export function SaludTab() {
  const { data, updateProfile, upsertHealthLog, deleteHealthLog } = useApp()
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)

  const logs = useMemo(
    () => [...(data?.healthLogs ?? [])].sort((a, b) => b.date.localeCompare(a.date)),
    [data?.healthLogs],
  )

  if (!data) return null

  const resetForm = () => {
    setForm(emptyForm())
    setEditingId(null)
  }

  const loadLog = (log: HealthLog) => {
    setEditingId(log.id)
    setForm({
      date: log.date,
      weightKg: log.weightKg,
      bodyFat: log.bodyFat,
      calories: log.calories,
      protein: log.protein,
      carbs: log.carbs,
      fat: log.fat,
    })
  }

  const save = () => {
    upsertHealthLog({
      id: editingId ?? undefined,
      date: form.date,
      weightKg: numOrUndef(form.weightKg),
      bodyFat: numOrUndef(form.bodyFat),
      calories: numOrUndef(form.calories),
      protein: numOrUndef(form.protein),
      carbs: numOrUndef(form.carbs),
      fat: numOrUndef(form.fat),
    })
    resetForm()
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <SectionTitle>Perfil</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="height">Altura (cm)</Label>
            <Input
              id="height"
              type="number"
              min={100}
              max={250}
              value={data.profile.heightCm || ''}
              onChange={(e) => updateProfile({ heightCm: Number(e.target.value) || 0 })}
            />
          </div>
          <div>
            <Label htmlFor="baseline-bf">Grasa corporal base (%)</Label>
            <Input
              id="baseline-bf"
              type="number"
              step={0.1}
              placeholder="Opcional"
              value={data.profile.baselineBodyFat ?? ''}
              onChange={(e) =>
                updateProfile({
                  baselineBodyFat: e.target.value === '' ? undefined : Number(e.target.value),
                })
              }
            />
          </div>
        </div>
      </Card>

      <Card className="space-y-3">
        <SectionTitle>{editingId ? 'Editar registro' : 'Registro diario'}</SectionTitle>
        <p className="text-sm text-slate-400">Solo rellena lo que quieras hoy; el resto es opcional.</p>
        <div>
          <Label htmlFor="log-date">Fecha</Label>
          <Input
            id="log-date"
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Peso (kg)" id="weight" value={form.weightKg} onChange={(v) => setForm((f) => ({ ...f, weightKg: v }))} />
          <Field
            label="Grasa (%)"
            id="bf"
            value={form.bodyFat}
            onChange={(v) => setForm((f) => ({ ...f, bodyFat: v }))}
          />
          <Field
            label="Calorías"
            id="kcal"
            value={form.calories}
            onChange={(v) => setForm((f) => ({ ...f, calories: v }))}
          />
          <Field
            label="Proteína (g)"
            id="prot"
            value={form.protein}
            onChange={(v) => setForm((f) => ({ ...f, protein: v }))}
          />
          <Field label="Carbos (g)" id="carb" value={form.carbs} onChange={(v) => setForm((f) => ({ ...f, carbs: v }))} />
          <Field label="Grasas (g)" id="fat" value={form.fat} onChange={(v) => setForm((f) => ({ ...f, fat: v }))} />
        </div>
        <FormActions editing={!!editingId} onSave={save} onCancel={resetForm} />
      </Card>

      <SectionTitle>Historial</SectionTitle>
      {logs.length === 0 ? (
        <EmptyState
          title="Sin registros de salud"
          description="Anota tu peso, macros o calorías para ver tendencias en Estadísticas."
        />
      ) : (
        <ul className="space-y-2">
          {logs.map((log) => (
            <li key={log.id}>
              <Card className="flex items-start justify-between gap-2 p-3">
                <div>
                  <p className="font-medium capitalize text-slate-100">{formatDisplayDate(log.date)}</p>
                  <p className="mt-1 text-sm text-slate-400">{summaryLine(log)}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
                    onClick={() => loadLog(log)}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="rounded-lg p-2 text-slate-400 hover:text-red-400"
                    onClick={() => {
                      if (confirm('¿Eliminar este registro?')) deleteHealthLog(log.id)
                      if (editingId === log.id) resetForm()
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Field({
  label,
  id,
  value,
  onChange,
}: {
  label: string
  id: string
  value?: number
  onChange: (v: number | undefined) => void
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        step={label.includes('%') ? 0.1 : 1}
        placeholder="—"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
      />
    </div>
  )
}

function FormActions({
  editing,
  onSave,
  onCancel,
}: {
  editing: boolean
  onSave: () => void
  onCancel: () => void
}) {
  return (
    <div className="flex gap-2">
      <Button className="flex-1" onClick={onSave}>
        {editing ? 'Actualizar' : 'Guardar'}
      </Button>
      {editing ? (
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      ) : null}
    </div>
  )
}

function numOrUndef(n?: number): number | undefined {
  if (n == null || Number.isNaN(n)) return undefined
  return n
}

function summaryLine(log: HealthLog): string {
  const parts: string[] = []
  if (log.weightKg != null) parts.push(`${log.weightKg} kg`)
  if (log.bodyFat != null) parts.push(`${log.bodyFat}% grasa`)
  if (log.calories != null) parts.push(`${log.calories} kcal`)
  if (log.protein != null) parts.push(`P ${log.protein}g`)
  return parts.length ? parts.join(' · ') : 'Sin datos numéricos'
}