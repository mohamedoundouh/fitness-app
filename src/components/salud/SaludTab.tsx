import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatDisplayDate, todayIso } from '../../lib/stats'
import type { HealthLog } from '../../lib/types'
import { Button, Card, EmptyState, IconButton, Input, Label, SectionTitle } from '../ui'
import { ConfirmDialog } from '../ConfirmDialog'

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
  const { data, updateProfile, upsertHealthLog, deleteHealthLog, showFlash } = useApp()
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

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
    const hasAny =
      form.weightKg != null ||
      form.bodyFat != null ||
      form.calories != null ||
      form.protein != null ||
      form.carbs != null ||
      form.fat != null
    if (!hasAny) {
      showFlash('Añade al menos un valor antes de guardar')
      return
    }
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
    showFlash(editingId ? 'Registro actualizado' : 'Registro guardado')
    resetForm()
  }

  return (
    <div className="space-y-4 pb-4">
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
          <Field label="Peso (kg)" id="weight" inputMode="decimal" step={0.1} value={form.weightKg} onChange={(v) => setForm((f) => ({ ...f, weightKg: v }))} />
          <Field label="Grasa (%)" id="bf" inputMode="decimal" step={0.1} value={form.bodyFat} onChange={(v) => setForm((f) => ({ ...f, bodyFat: v }))} />
          <Field label="Calorías" id="kcal" inputMode="numeric" value={form.calories} onChange={(v) => setForm((f) => ({ ...f, calories: v }))} />
          <Field label="Proteína (g)" id="prot" inputMode="numeric" value={form.protein} onChange={(v) => setForm((f) => ({ ...f, protein: v }))} />
          <Field label="Carbos (g)" id="carb" inputMode="numeric" value={form.carbs} onChange={(v) => setForm((f) => ({ ...f, carbs: v }))} />
          <Field label="Grasas (g)" id="fat" inputMode="numeric" value={form.fat} onChange={(v) => setForm((f) => ({ ...f, fat: v }))} />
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
                <div className="flex shrink-0 gap-0">
                  <IconButton label="Editar registro" onClick={() => loadLog(log)}>
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                  <IconButton label="Eliminar registro" variant="danger" onClick={() => setDeleteTarget(log.id)}>
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={deleteTarget != null}
        title="Eliminar registro"
        message="¿Eliminar este registro de salud?"
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (deleteTarget) {
            deleteHealthLog(deleteTarget)
            if (editingId === deleteTarget) resetForm()
            showFlash('Registro eliminado')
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
  onChange,
  inputMode,
  step,
}: {
  label: string
  id: string
  value?: number
  onChange: (v: number | undefined) => void
  inputMode?: 'numeric' | 'decimal'
  step?: number
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="number"
        step={step ?? (label.includes('%') ? 0.1 : 1)}
        inputMode={inputMode ?? 'numeric'}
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
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button className="flex-1" onClick={onSave}>
        {editing ? 'Actualizar' : 'Guardar'}
      </Button>
      {editing ? (
        <Button variant="secondary" className="sm:w-auto" onClick={onCancel}>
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