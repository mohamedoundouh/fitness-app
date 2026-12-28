import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatDisplayDate, todayIso } from '../../lib/stats'
import type { HealthLog } from '../../lib/types'
import { Button, Card, ConfirmDialog, EmptyState, Input, Label, SectionTitle } from '../ui'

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
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<HealthLog | null>(null)

  const logs = useMemo(
    () => [...(data?.healthLogs ?? [])].sort((a, b) => b.date.localeCompare(a.date)),
    [data?.healthLogs],
  )

  if (!data) return null

  const resetForm = () => {
    setForm(emptyForm())
    setEditingId(null)
    setFormError(null)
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
    setFormError(null)
  }

  const validate = (): boolean => {
    if (form.bodyFat != null && (form.bodyFat < 0 || form.bodyFat > 100)) {
      setFormError('La grasa corporal debe estar entre 0 y 100 %.')
      return false
    }
    if (form.weightKg != null && (form.weightKg <= 0 || form.weightKg > 500)) {
      setFormError('El peso debe ser un valor razonable (0–500 kg).')
      return false
    }
    const hasAny =
      form.weightKg != null ||
      form.bodyFat != null ||
      form.calories != null ||
      form.protein != null ||
      form.carbs != null ||
      form.fat != null
    if (!hasAny) {
      setFormError('Rellena al menos un campo numérico para guardar.')
      return false
    }
    setFormError(null)
    return true
  }

  const save = () => {
    if (!validate()) return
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
              inputMode="numeric"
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
              inputMode="decimal"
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
          <Field label="Peso (kg)" id="weight" decimal value={form.weightKg} onChange={(v) => setForm((f) => ({ ...f, weightKg: v }))} />
          <Field
            label="Grasa (%)"
            id="bf"
            decimal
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
        {formError ? (
          <p className="text-sm text-red-400" role="alert">
            {formError}
          </p>
        ) : null}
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
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800"
                    aria-label="Editar registro"
                    onClick={() => loadLog(log)}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-400 hover:text-red-400"
                    aria-label="Eliminar registro"
                    onClick={() => setDeleteTarget(log)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title="Eliminar registro"
        message="¿Eliminar este registro de salud?"
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (deleteTarget) {
            deleteHealthLog(deleteTarget.id)
            if (editingId === deleteTarget.id) resetForm()
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}

function Field({
  label,
  id,
  value,
  decimal,
  onChange,
}: {
  label: string
  id: string
  value?: number
  decimal?: boolean
  onChange: (v: number | undefined) => void
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        step={decimal || label.includes('%') ? 0.1 : 1}
        inputMode={decimal || label.includes('%') ? 'decimal' : 'numeric'}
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
      <Button className="min-h-11 flex-1" onClick={onSave}>
        {editing ? 'Actualizar' : 'Guardar'}
      </Button>
      {editing ? (
        <Button variant="secondary" className="min-h-11" onClick={onCancel}>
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