import { useMemo, useState } from 'react'
import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react'
import { useApp } from '../../context/useApp'
import { navyFromCheckInMeasures } from '../../lib/bodyComposition'
import { recoveryAdvice } from '../../lib/advice'
import {
  RECOVERY_STATUS_LABEL,
  latestRecoveryFromCheckIns,
  recoveryFromCheckIn,
} from '../../lib/sleepRecovery'
import { checkInSummary, moodHint, formatWaterShort } from '../../lib/checkin'
import {
  kpiHintWithDate,
  kpiWeightHint,
  latestCheckInWith,
  latestHealthLogWith,
  latestHealthLogWithWeight,
  latestWeightPair,
} from '../../lib/metrics'
import { formatDisplayDate, todayIso } from '../../lib/stats'
import { isExpertUi } from '../../lib/uiMode'
import { formatBmi, formatKg } from '../../lib/numbers'
import { FieldHelp } from '../help/FieldHelp'
import type { DailyCheckIn, HealthLog } from '../../lib/types'
import { Button, Card, EmptyState, IconButton, Input, NumericInput } from '../ui'
import { CompactMetric, HeroMetric, KpiStrip, OptionalChip, QuestionCard } from '../data-entry'
import { AdviceList } from '../advice/AdviceCard'
import { ConfirmDialog } from '../ConfirmDialog'
import { DataBackupSection } from '../DataBackupSection'
import { UserProfileSection } from '../profile/UserProfileSection'
import { BreathingExercise } from './BreathingExercise'
import { DailyCheckInCard } from './DailyCheckInCard'

type LogDraft = Omit<HealthLog, 'id'>

const emptyForm = (): LogDraft => ({
  date: todayIso(),
  weightKg: undefined,
  bodyFat: undefined,
  calories: undefined,
  protein: undefined,
  carbs: undefined,
  fat: undefined,
  restingHeartRateBpm: undefined,
  hrvMs: undefined,
})

function fromLog(log: HealthLog): LogDraft {
  return {
    date: log.date,
    weightKg: log.weightKg,
    bodyFat: log.bodyFat,
    calories: log.calories,
    protein: log.protein,
    carbs: log.carbs,
    fat: log.fat,
    restingHeartRateBpm: log.restingHeartRateBpm,
    hrvMs: log.hrvMs,
  }
}

export function SaludTab() {
  const { data, updateProfile, upsertHealthLog, deleteHealthLog, deleteCheckIn, showFlash, patchCheckIn } =
    useApp()
  const [checkInDate, setCheckInDate] = useState(todayIso())
  const [form, setForm] = useState<LogDraft | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ healthId?: string; checkInId?: string } | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [showFat, setShowFat] = useState(false)
  const [showCals, setShowCals] = useState(false)
  const [showMacros, setShowMacros] = useState(false)
  const [showDate, setShowDate] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showVitals, setShowVitals] = useState(false)
  const [heightDraft, setHeightDraft] = useState<number | undefined>(undefined)

  const history = useMemo(() => mergeHistory(data?.healthLogs ?? [], data?.checkIns ?? []), [data?.healthLogs, data?.checkIns])
  const recovery = useMemo(() => {
    const weight = data ? latestHealthLogWithWeight(data.healthLogs)?.weightKg : undefined
    return recoveryAdvice(data?.checkIns ?? [], data?.healthLogs ?? [], weight, data?.userProfile)
  }, [data?.checkIns, data?.healthLogs, data?.userProfile])

  const expertUi = isExpertUi(data?.userProfile)

  const saludKpis = useMemo(() => {
    if (!data) return []
    const weightPair = latestWeightPair(data.healthLogs)
    const lastWeight = weightPair?.current
    const delta =
      weightPair?.current.weightKg != null && weightPair.previous?.weightKg != null
        ? weightPair.current.weightKg! - weightPair.previous.weightKg!
        : undefined
    const lastMood = latestCheckInWith(data.checkIns ?? [], 'mood')
    const lastWater = latestCheckInWith(data.checkIns ?? [], 'waterMl')
    const lastSleep = latestCheckInWith(data.checkIns ?? [], 'sleepHours')
    const lastBodyFat = latestHealthLogWith(data.healthLogs, 'bodyFat')
    const measuresRow = latestCheckInWith(data.checkIns ?? [], 'measures')
    const navy =
      measuresRow?.measures != null
        ? navyFromCheckInMeasures(measuresRow.measures, data.profile)
        : { reason: 'missing' as const }
    const todayCheckIn = data.checkIns?.find((c) => c.date === todayIso())
    const recoveryToday = recoveryFromCheckIn(todayCheckIn)
    const recoveryGlobal = latestRecoveryFromCheckIns(data.checkIns ?? [])

    return [
      lastWeight?.weightKg != null
        ? {
            label: 'Peso',
            value: formatKg(lastWeight.weightKg),
            hint: kpiWeightHint({
              date: lastWeight.date,
              deltaKg: delta,
              fallbackWhenToday: 'último',
            }),
          }
        : null,
      lastMood?.mood != null
        ? {
            label: 'Ánimo',
            value: moodHint(lastMood.mood) ?? String(lastMood.mood),
            hint: kpiHintWithDate('último', lastMood.date),
          }
        : null,
      lastWater?.waterMl != null
        ? {
            label: 'Agua',
            value: formatWaterShort(lastWater.waterMl),
            hint: kpiHintWithDate('último', lastWater.date),
          }
        : null,
      lastSleep?.sleepHours != null
        ? {
            label: 'Sueño',
            value: `${lastSleep.sleepHours.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h`,
            hint: kpiHintWithDate('último', lastSleep.date),
          }
        : null,
      lastBodyFat?.bodyFat != null
        ? {
            label: 'Grasa',
            value: `${lastBodyFat.bodyFat}%`,
            hint: kpiHintWithDate('último', lastBodyFat.date),
          }
        : null,
      expertUi && navy.percent != null
        ? {
            label: 'Grasa Navy',
            value: `${navy.percent}%`,
            hint: kpiHintWithDate('medidas', measuresRow?.date),
          }
        : null,
      recoveryToday.status !== 'unknown'
        ? {
            label: 'Recuperación',
            value: RECOVERY_STATUS_LABEL[recoveryToday.status],
            hint:
              recoveryToday.score != null
                ? `hoy · ${recoveryToday.score}/100`
                : RECOVERY_STATUS_LABEL[recoveryGlobal.status],
          }
        : recoveryGlobal.status !== 'unknown'
          ? {
              label: 'Recuperación',
              value: RECOVERY_STATUS_LABEL[recoveryGlobal.status],
              hint: recoveryGlobal.score != null ? `${recoveryGlobal.score}/100` : 'último check-in',
            }
          : null,
    ].filter((x): x is { label: string; value: string; hint: string } => x != null)
  }, [data, expertUi])

  if (!data) return null

  const todayLog = data.healthLogs.find((l) => l.date === todayIso())
  const draft = form ?? (todayLog ? fromLog(todayLog) : emptyForm())
  const vitalsOn = showVitals || draft.restingHeartRateBpm != null || draft.hrvMs != null
  const fatOn = showFat || draft.bodyFat != null
  const calsOn = showCals || draft.calories != null
  const macrosOn = showMacros || draft.protein != null || draft.carbs != null || draft.fat != null
  const heightValue = heightDraft ?? data.profile.heightCm
  const latestWeight = draft.weightKg ?? latestHealthLogWithWeight(data.healthLogs)?.weightKg
  const bmi = formatBmi(latestWeight, data.profile.heightCm)

  const applyLog = (log: HealthLog) => {
    setEditingId(log.id)
    setForm(fromLog(log))
    setShowFat(log.bodyFat != null)
    setShowCals(log.calories != null)
    setShowMacros(log.protein != null || log.carbs != null || log.fat != null)
    setShowDate(log.date !== todayIso())
    setFormError(null)
  }

  const resetForm = () => {
    setForm(null)
    setEditingId(null)
    setFormError(null)
    setShowFat(false)
    setShowCals(false)
    setShowMacros(false)
    setShowDate(false)
  }

  const onDateChange = (date: string) => {
    const existing = data.healthLogs.find((l) => l.date === date)
    if (existing) {
      applyLog(existing)
      return
    }
    setEditingId(null)
    setForm((f) => ({ ...(f ?? emptyForm()), date }))
  }

  const validate = (current: LogDraft): string | null => {
    if (!current.date) return 'Elige una fecha para el registro.'
    const hasAny =
      current.weightKg != null ||
      current.bodyFat != null ||
      current.calories != null ||
      current.protein != null ||
      current.carbs != null ||
      current.fat != null ||
      current.restingHeartRateBpm != null ||
      current.hrvMs != null
    if (!hasAny) return 'Anota al menos el peso, o añade un dato extra.'
    if (current.weightKg != null && (current.weightKg < 20 || current.weightKg > 400)) {
      return 'El peso debe estar entre 20 y 400 kg.'
    }
    if (current.bodyFat != null && (current.bodyFat < 1 || current.bodyFat > 80)) {
      return 'La grasa corporal debe estar entre 1 y 80 %.'
    }
    if (current.calories != null && (current.calories < 0 || current.calories > 20000)) {
      return 'Las calorías deben estar entre 0 y 20 000.'
    }
    for (const [label, value, max] of [
      ['Proteína', current.protein, 1000],
      ['Carbos', current.carbs, 2000],
      ['Grasas', current.fat, 1000],
    ] as const) {
      if (value != null && (value < 0 || value > max)) return `${label} fuera de rango.`
    }
    return null
  }

  const save = () => {
    const current = draft
    const error = validate(current)
    if (error) {
      setFormError(error)
      showFlash(error, 'error')
      return
    }
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    upsertHealthLog({
      id: editingId ?? todayLog?.id,
      date: current.date,
      weightKg: current.weightKg,
      bodyFat: fatOn ? current.bodyFat : undefined,
      calories: calsOn ? current.calories : undefined,
      protein: macrosOn ? current.protein : undefined,
      carbs: macrosOn ? current.carbs : undefined,
      fat: macrosOn ? current.fat : undefined,
      restingHeartRateBpm: vitalsOn ? current.restingHeartRateBpm : undefined,
      hrvMs: vitalsOn ? current.hrvMs : undefined,
    })
    showFlash(editingId || todayLog ? 'Registro actualizado' : 'Peso guardado')
    resetForm()
  }

  const commitHeight = (value: number | undefined) => {
    setHeightDraft(value)
    if (value == null) return
    if (value < 100 || value > 250) {
      showFlash('La altura debe estar entre 100 y 250 cm.', 'error')
      return
    }
    updateProfile({ heightCm: Math.round(value) })
  }

  const question =
    editingId && draft.date !== todayIso() ? '¿Qué anotamos ese día?' : '¿Cuánto pesas hoy?'

  return (
    <div className="space-y-4 pb-4">
      <UserProfileSection />
      {saludKpis.length > 0 ? <KpiStrip items={saludKpis} /> : null}
      <DailyCheckInCard date={checkInDate} onDateChange={setCheckInDate} />
      <BreathingExercise
        onCompleteMinutes={(minutes) => {
          const existing = data.checkIns?.find((c) => c.date === checkInDate)
          patchCheckIn(checkInDate, {
            habits: {
              ...existing?.habits,
              breathingMinutes: Math.max(existing?.habits?.breathingMinutes ?? 0, minutes) || minutes,
            },
          })
          showFlash(`${minutes} min de respiración guardados`)
        }}
      />
      <AdviceList items={recovery} />

      <QuestionCard
        question={question}
        hint="Lo único necesario es el peso. Grasa, calorías y macros se añaden solo si los quieres hoy."
      >
        <HeroMetric
          id="weight"
          label="Peso"
          unit="kg"
          mode="decimal"
          min={20}
          max={400}
          value={draft.weightKg}
          onValueChange={(v) => setForm({ ...draft, weightKg: v })}
          placeholder="—"
        />

        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Añadir a este registro</p>
          <div className="flex flex-wrap gap-2">
            <OptionalChip
              label="Grasa %"
              active={fatOn}
              onClick={() => {
                const next = !fatOn
                setShowFat(next)
                setForm({ ...draft, bodyFat: next ? draft.bodyFat : undefined })
              }}
            />
            <OptionalChip
              label="Calorías"
              active={calsOn}
              onClick={() => {
                const next = !calsOn
                setShowCals(next)
                setForm({ ...draft, calories: next ? draft.calories : undefined })
              }}
            />
            <OptionalChip
              label="Macros"
              active={macrosOn}
              onClick={() => {
                const next = !macrosOn
                setShowMacros(next)
                setForm(
                  next
                    ? { ...draft }
                    : { ...draft, protein: undefined, carbs: undefined, fat: undefined },
                )
              }}
            />
            {expertUi ? (
              <OptionalChip
                label="FC / HRV"
                active={vitalsOn}
                onClick={() => {
                  const next = !vitalsOn
                  setShowVitals(next)
                  setForm({
                    ...draft,
                    restingHeartRateBpm: next ? draft.restingHeartRateBpm : undefined,
                    hrvMs: next ? draft.hrvMs : undefined,
                  })
                }}
              />
            ) : null}
            <OptionalChip label="Otra fecha" active={showDate} onClick={() => setShowDate((v) => !v)} />
          </div>
        </div>

        {fatOn ? (
          <CompactMetric
            id="bf"
            label="Grasa corporal"
            unit="%"
            mode="decimal"
            min={1}
            max={80}
            value={draft.bodyFat}
            onValueChange={(v) => setForm({ ...draft, bodyFat: v })}
          />
        ) : null}

        {calsOn ? (
          <CompactMetric
            id="kcal"
            label="Calorías del día"
            unit="kcal"
            mode="numeric"
            min={0}
            max={20000}
            value={draft.calories}
            onValueChange={(v) => setForm({ ...draft, calories: v })}
          />
        ) : null}

        {vitalsOn ? (
          <div className="grid grid-cols-2 gap-2">
            <CompactMetric
              id="log-rhr"
              label="FC reposo"
              unit="lpm"
              mode="numeric"
              min={35}
              max={120}
              value={draft.restingHeartRateBpm}
              onValueChange={(v) => setForm({ ...draft, restingHeartRateBpm: v })}
            />
            <div>
              <div className="mb-1 flex items-center gap-1 text-sm font-medium text-slate-400">
                <span id="log-hrv-label">HRV</span>
                <span className="font-normal text-slate-500">· ms</span>
                <FieldHelp term="hrv" label="Ayuda sobre HRV" />
              </div>
              <NumericInput
                id="log-hrv"
                mode="numeric"
                min={5}
                max={250}
                value={draft.hrvMs}
                onValueChange={(v) => setForm({ ...draft, hrvMs: v })}
                placeholder="—"
                className="text-lg font-semibold tabular-nums"
                aria-labelledby="log-hrv-label"
              />
            </div>
          </div>
        ) : null}

        {macrosOn ? (
          <div className="grid grid-cols-3 gap-2">
            <CompactMetric
              id="prot"
              label="Proteína"
              unit="g"
              mode="numeric"
              value={draft.protein}
              onValueChange={(v) => setForm({ ...draft, protein: v })}
            />
            <CompactMetric
              id="carb"
              label="Carbos"
              unit="g"
              mode="numeric"
              value={draft.carbs}
              onValueChange={(v) => setForm({ ...draft, carbs: v })}
            />
            <CompactMetric
              id="fat"
              label="Grasas"
              unit="g"
              mode="numeric"
              value={draft.fat}
              onValueChange={(v) => setForm({ ...draft, fat: v })}
            />
          </div>
        ) : null}

        {showDate ? (
          <div>
            <label htmlFor="log-date" className="mb-1 block text-sm font-medium text-slate-400">
              Fecha
            </label>
            <Input id="log-date" type="date" value={draft.date} onChange={(e) => onDateChange(e.target.value)} />
          </div>
        ) : null}

        {formError ? (
          <p className="text-sm text-red-400" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button className="flex-1" onClick={save}>
            {editingId || todayLog ? 'Actualizar' : 'Guardar peso'}
          </Button>
          {editingId ? (
            <Button variant="secondary" onClick={resetForm}>
              Cancelar
            </Button>
          ) : null}
        </div>
      </QuestionCard>

      <div className="rounded-radius-lg border border-slate-800 bg-surface-elevated/60 px-4 py-3">
        <button
          type="button"
          className="flex min-h-11 w-full items-center justify-between gap-2 text-left"
          onClick={() => setShowProfile((v) => !v)}
          aria-expanded={showProfile}
        >
          <span className="text-sm text-slate-300">
            Altura {data.profile.heightCm} cm
            {bmi ? ` · IMC ${bmi}` : ''}
            {latestWeight != null ? ` · ${latestWeight} kg` : ''}
          </span>
          {showProfile ? <ChevronUp className="h-5 w-5 text-slate-500" /> : <ChevronDown className="h-5 w-5 text-slate-500" />}
        </button>
        {showProfile ? (
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-800 pt-3">
            <div>
              <label htmlFor="height" className="mb-1 block text-sm font-medium text-slate-400">
                Altura · cm
              </label>
              <NumericInput
                id="height"
                mode="numeric"
                min={100}
                max={250}
                decimals={0}
                value={heightValue}
                onValueChange={commitHeight}
              />
            </div>
            <div>
              <label htmlFor="baseline-bf" className="mb-1 block text-sm font-medium text-slate-400">
                Grasa base · %
              </label>
              <NumericInput
                id="baseline-bf"
                mode="decimal"
                min={1}
                max={80}
                placeholder="Opcional"
                value={data.profile.baselineBodyFat}
                onValueChange={(v) => {
                  if (v != null && (v < 1 || v > 80)) {
                    showFlash('La grasa base debe estar entre 1 y 80 %.', 'error')
                    return
                  }
                  updateProfile({ baselineBodyFat: v })
                }}
              />
            </div>
          </div>
        ) : null}
      </div>

      <h2 className="text-lg font-semibold tracking-tight text-slate-100">Historial</h2>
      {history.length === 0 ? (
        <EmptyState
          title="Aún no hay nada anotado"
          description="El check-in del día se guarda al tocar. El peso, cuando quieras."
        />
      ) : (
        <ul className="space-y-2">
          {history.map((row) => (
            <li key={row.date}>
              <div className="flex items-start justify-between gap-2 rounded-radius-lg border border-slate-700/60 bg-surface-elevated px-4 py-3">
                <div className="min-w-0">
                  <p className="font-medium capitalize text-slate-100">{formatDisplayDate(row.date)}</p>
                  <p className="mt-1 text-sm text-slate-400">{historySummary(row)}</p>
                </div>
                <div className="flex shrink-0">
                  <IconButton
                    label="Editar registro"
                    onClick={() => {
                      if (row.health) applyLog(row.health)
                      setCheckInDate(row.date)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                  <IconButton
                    label="Eliminar registro"
                    variant="danger"
                    onClick={() => setDeleteTarget({ healthId: row.health?.id, checkInId: row.checkIn?.id })}
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Card className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-200">Privacidad</h3>
        <p className="text-sm text-slate-400">
          Tus registros viven solo en este navegador (IndexedDB). No hay cuenta en la nube ni sincronización automática.
        </p>
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => document.getElementById('data-backup-section')?.scrollIntoView({ behavior: 'smooth' })}
        >
          Ir a exportar copia
        </Button>
      </Card>

      <DataBackupSection />

      <ConfirmDialog
        open={deleteTarget != null}
        title="Eliminar registro"
        message="¿Eliminar el peso y el check-in de este día?"
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (deleteTarget?.healthId) {
            deleteHealthLog(deleteTarget.healthId)
            if (editingId === deleteTarget.healthId) resetForm()
          }
          if (deleteTarget?.checkInId) deleteCheckIn(deleteTarget.checkInId)
          showFlash('Registro eliminado')
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}

function summaryLine(log: HealthLog): string {
  const parts: string[] = []
  if (log.weightKg != null) parts.push(`${log.weightKg} kg`)
  if (log.bodyFat != null) parts.push(`${log.bodyFat}% grasa`)
  if (log.calories != null) parts.push(`${log.calories} kcal`)
  if (log.protein != null) parts.push(`P ${log.protein}g`)
  if (log.carbs != null) parts.push(`C ${log.carbs}g`)
  if (log.fat != null) parts.push(`G ${log.fat}g`)
  return parts.join(' · ')
}

function mergeHistory(healthLogs: HealthLog[], checkIns: DailyCheckIn[]) {
  const dates = new Set([...healthLogs.map((l) => l.date), ...checkIns.map((c) => c.date)])
  return [...dates]
    .sort((a, b) => b.localeCompare(a))
    .map((date) => ({
      date,
      health: healthLogs.find((l) => l.date === date),
      checkIn: checkIns.find((c) => c.date === date),
    }))
}

function historySummary(row: { health?: HealthLog; checkIn?: DailyCheckIn }): string {
  const parts: string[] = []
  if (row.health) {
    const health = summaryLine(row.health)
    if (health) parts.push(health)
  }
  if (row.checkIn) parts.push(checkInSummary(row.checkIn))
  return parts.length ? parts.join(' · ') : 'Sin datos'
}
