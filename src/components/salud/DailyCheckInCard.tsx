import { useEffect, useState } from 'react'
import { useApp } from '../../context/useApp'
import {
  ACTIVITY_OPTIONS,
  ENERGY_OPTIONS,
  MOOD_OPTIONS,
  QUALITY_OPTIONS,
  SLEEP_HOUR_CHIPS,
  STRESS_OPTIONS,
  WATER_GLASS_CHIPS,
  glassesToMl,
  litersToMl,
  mlToGlasses,
  mlToLiters,
  moodHint,
} from '../../lib/checkin'
import { muscleGroupLabel } from '../../lib/format'
import { todayIso } from '../../lib/stats'
import type { ActivityLevel, BodyMeasures, DailyCheckIn, Scale5 } from '../../lib/types'
import { CompactMetric, OptionalChip, QuestionCard, ScaleChips, Stepper } from '../data-entry'
import { isExpertUi } from '../../lib/uiMode'
import { FieldHelp } from '../help/FieldHelp'
import { FilterChip, Input, NumericInput } from '../ui'

export function DailyCheckInCard({
  date,
  onDateChange,
}: {
  date: string
  onDateChange: (date: string) => void
}) {
  const { data, patchCheckIn, updateUserProfile } = useApp()
  const checkIn = data?.checkIns?.find((c) => c.date === date)
  const [showDate, setShowDate] = useState(date !== todayIso())
  const [showSleep, setShowSleep] = useState(false)
  const [showWater, setShowWater] = useState(false)
  const [showActivity, setShowActivity] = useState(false)
  const [showEnergy, setShowEnergy] = useState(false)
  const [showStress, setShowStress] = useState(false)
  const [showMeasures, setShowMeasures] = useState(false)
  const [showSoreness, setShowSoreness] = useState(false)
  const [showStepsExact, setShowStepsExact] = useState(false)
  const [waterLiters, setWaterLiters] = useState(false)
  const [showChest, setShowChest] = useState(false)
  const [showHips, setShowHips] = useState(false)
  const [showNeck, setShowNeck] = useState(false)
  const [showThigh, setShowThigh] = useState(false)
  const [showRecovery, setShowRecovery] = useState(false)
  const [showHabits, setShowHabits] = useState(false)

  useEffect(() => {
    setShowDate(date !== todayIso())
  }, [date])

  if (!data) return null

  const patch = (next: Partial<Omit<DailyCheckIn, 'id' | 'date'>>) => patchCheckIn(date, next)

  const sleepOn = showSleep || checkIn?.sleepHours != null || checkIn?.sleepQuality != null
  const waterOn = showWater || checkIn?.waterMl != null
  const activityOn = showActivity || checkIn?.steps != null || checkIn?.activityLevel != null
  const energyOn = showEnergy || checkIn?.energy != null
  const stressOn = showStress || checkIn?.stress != null
  const measuresOn = showMeasures || hasAnyMeasure(checkIn?.measures)
  const sorenessOn = showSoreness || checkIn?.restDay === true || (checkIn?.soreGroups?.length ?? 0) > 0
  const stepsExactOn = showStepsExact || checkIn?.steps != null
  const recoveryOn =
    showRecovery ||
    checkIn?.sleepInBedHours != null ||
    checkIn?.restingHeartRateBpm != null ||
    checkIn?.hrvMs != null
  const habitsOn =
    showHabits ||
    checkIn?.habits?.breathingMinutes != null ||
    checkIn?.habits?.meditationMinutes != null ||
    checkIn?.habits?.customDone != null
  const customLabel = data.userProfile?.customHabitLabel?.trim() || 'Hábito propio'
  const expertUi = isExpertUi(data.userProfile)

  const glasses = checkIn?.waterMl != null ? mlToGlasses(checkIn.waterMl) : 0
  const selectedMood = moodHint(checkIn?.mood)
  const isToday = date === todayIso()
  const question = isToday ? '¿Cómo te sientes hoy?' : '¿Cómo te sentiste ese día?'

  return (
    <QuestionCard
      question={question}
      hint="Una escala y se guarda. Sueño, agua, pasos y el resto solo si los pides."
    >
      <ScaleChips
        aria-label="Ánimo"
        value={checkIn?.mood}
        options={MOOD_OPTIONS}
        onChange={(v) => patch({ mood: v as Scale5 | undefined })}
      />
      {selectedMood ? <p className="text-center text-sm text-slate-400">{selectedMood}</p> : null}

      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Añadir al día</p>
        <div className="flex flex-wrap gap-2">
          <OptionalChip
            label="Sueño"
            active={sleepOn}
            onClick={() => {
              const next = !sleepOn
              setShowSleep(next)
              if (!next) patch({ sleepHours: undefined, sleepQuality: undefined })
            }}
          />
          <OptionalChip
            label="Agua"
            active={waterOn}
            onClick={() => {
              const next = !waterOn
              setShowWater(next)
              if (!next) patch({ waterMl: undefined })
            }}
          />
          <OptionalChip
            label="Actividad"
            active={activityOn}
            onClick={() => {
              const next = !activityOn
              setShowActivity(next)
              if (!next) {
                setShowStepsExact(false)
                patch({ steps: undefined, activityLevel: undefined })
              }
            }}
          />
          <OptionalChip
            label="Energía"
            active={energyOn}
            onClick={() => {
              const next = !energyOn
              setShowEnergy(next)
              if (!next) patch({ energy: undefined })
            }}
          />
          <OptionalChip
            label="Estrés"
            active={stressOn}
            onClick={() => {
              const next = !stressOn
              setShowStress(next)
              if (!next) patch({ stress: undefined })
            }}
          />
          {expertUi ? (
            <OptionalChip
              label="Medidas"
              active={measuresOn}
              onClick={() => {
                const next = !measuresOn
                setShowMeasures(next)
                if (!next) {
                  setShowChest(false)
                  setShowHips(false)
                  setShowNeck(false)
                  setShowThigh(false)
                  patch({ measures: undefined })
                }
              }}
            />
          ) : null}
          <OptionalChip
            label="Molestias"
            active={sorenessOn}
            onClick={() => {
              const next = !sorenessOn
              setShowSoreness(next)
              if (!next) patch({ restDay: undefined, soreGroups: undefined })
            }}
          />
          <OptionalChip
            label="Recuperación"
            active={recoveryOn}
            onClick={() => {
              const next = !recoveryOn
              setShowRecovery(next)
              if (!next) {
                patch({ sleepInBedHours: undefined, restingHeartRateBpm: undefined, hrvMs: undefined })
              }
            }}
          />
          <OptionalChip
            label="Hábitos"
            active={habitsOn}
            onClick={() => {
              const next = !habitsOn
              setShowHabits(next)
              if (!next) patch({ habits: undefined })
            }}
          />
          <OptionalChip label="Otra fecha" active={showDate} onClick={() => setShowDate((v) => !v)} />
        </div>
      </div>

      {sleepOn ? (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-300">Horas de sueño</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Horas de sueño">
            {SLEEP_HOUR_CHIPS.map((h) => (
              <FilterChip
                key={h}
                active={checkIn?.sleepHours === h}
                onClick={() => patch({ sleepHours: checkIn?.sleepHours === h ? undefined : h })}
              >
                {h} h
              </FilterChip>
            ))}
          </div>
          <CompactMetric
            id="sleep-hours"
            label="Otras horas"
            unit="h"
            mode="decimal"
            min={0}
            max={24}
            value={SLEEP_HOUR_CHIPS.includes(checkIn?.sleepHours ?? -1) ? undefined : checkIn?.sleepHours}
            onValueChange={(v) => patch({ sleepHours: v })}
          />
          <p className="text-sm font-medium text-slate-300">Calidad</p>
          <ScaleChips
            aria-label="Calidad del sueño"
            value={checkIn?.sleepQuality}
            options={QUALITY_OPTIONS}
            onChange={(v) => patch({ sleepQuality: v as Scale5 | undefined })}
          />
        </div>
      ) : null}

      {recoveryOn ? (
        <div className="space-y-3">
          <CompactMetric
            id="sleep-in-bed"
            label="Horas en cama"
            unit="h"
            mode="decimal"
            min={0}
            max={24}
            value={checkIn?.sleepInBedHours}
            onValueChange={(v) => patch({ sleepInBedHours: v })}
          />
          <CompactMetric
            id="rhr"
            label="FC reposo"
            unit="lpm"
            mode="numeric"
            min={35}
            max={120}
            value={checkIn?.restingHeartRateBpm}
            onValueChange={(v) => patch({ restingHeartRateBpm: v })}
          />
          <HrvMetric
            id="hrv"
            value={checkIn?.hrvMs}
            onValueChange={(v) => patch({ hrvMs: v })}
          />
        </div>
      ) : null}

      {habitsOn ? (
        <div className="space-y-3">
          <CompactMetric
            id="breath-min"
            label="Respiración"
            unit="min"
            mode="numeric"
            min={1}
            max={120}
            value={checkIn?.habits?.breathingMinutes}
            onValueChange={(v) =>
              patch({
                habits: {
                  ...checkIn?.habits,
                  breathingMinutes: v,
                },
              })
            }
          />
          <CompactMetric
            id="meditation-min"
            label="Meditación"
            unit="min"
            mode="numeric"
            min={1}
            max={120}
            value={checkIn?.habits?.meditationMinutes}
            onValueChange={(v) =>
              patch({
                habits: {
                  ...checkIn?.habits,
                  meditationMinutes: v,
                },
              })
            }
          />
          {data.userProfile?.onboardingComplete ? (
            <div>
              <label htmlFor="custom-habit-label" className="mb-1 block text-sm font-medium text-slate-400">
                Nombre del hábito propio
              </label>
              <Input
                id="custom-habit-label"
                placeholder="P. ej. Estiramientos"
                value={data.userProfile.customHabitLabel ?? ''}
                onChange={(e) =>
                  updateUserProfile({ customHabitLabel: e.target.value.trim() || undefined })
                }
              />
            </div>
          ) : null}
          <FilterChip
            active={checkIn?.habits?.customDone === true}
            onClick={() =>
              patch({
                habits: {
                  ...checkIn?.habits,
                  customDone: checkIn?.habits?.customDone ? undefined : true,
                },
              })
            }
          >
            {customLabel}
          </FilterChip>
        </div>
      ) : null}

      {waterOn ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-slate-300">Agua</p>
            <button
              type="button"
              className="min-h-11 rounded-full px-3 text-sm text-slate-400 hover:text-slate-200"
              onClick={() => setWaterLiters((v) => !v)}
            >
              {waterLiters ? 'En vasos' : 'En litros'}
            </button>
          </div>
          {waterLiters ? (
            <CompactMetric
              id="water-l"
              label="Litros"
              unit="L"
              mode="decimal"
              min={0}
              max={8}
              value={checkIn?.waterMl != null ? mlToLiters(checkIn.waterMl) : undefined}
              onValueChange={(v) => patch({ waterMl: v == null ? undefined : litersToMl(v) })}
            />
          ) : (
            <>
              <Stepper
                ariaLabel="Vasos de agua"
                value={glasses}
                min={0}
                max={20}
                suffix="vasos"
                onChange={(n) => patch({ waterMl: n === 0 ? undefined : glassesToMl(n) })}
              />
              <div className="flex flex-wrap gap-2" role="group" aria-label="Vasos rápidos">
                {WATER_GLASS_CHIPS.map((n) => (
                  <FilterChip
                    key={n}
                    active={glasses === n && checkIn?.waterMl != null}
                    onClick={() => patch({ waterMl: glasses === n ? undefined : glassesToMl(n) })}
                  >
                    {n} vasos
                  </FilterChip>
                ))}
              </div>
            </>
          )}
        </div>
      ) : null}

      {activityOn ? (
        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-300">Nivel de actividad</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Actividad">
            {ACTIVITY_OPTIONS.map((opt) => (
              <FilterChip
                key={opt.value}
                active={checkIn?.activityLevel === opt.value}
                onClick={() =>
                  patch({
                    activityLevel: checkIn?.activityLevel === opt.value ? undefined : (opt.value as ActivityLevel),
                  })
                }
              >
                {opt.label}
              </FilterChip>
            ))}
          </div>
          <OptionalChip
            label="Pasos exactos"
            active={stepsExactOn}
            onClick={() => {
              const next = !stepsExactOn
              setShowStepsExact(next)
              if (!next) patch({ steps: undefined })
            }}
          />
          {stepsExactOn ? (
            <CompactMetric
              id="steps"
              label="Pasos"
              mode="numeric"
              min={0}
              max={200000}
              value={checkIn?.steps}
              onValueChange={(v) => patch({ steps: v })}
            />
          ) : null}
        </div>
      ) : null}

      {energyOn ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-300">Energía</p>
          <ScaleChips
            aria-label="Energía"
            value={checkIn?.energy}
            options={ENERGY_OPTIONS}
            onChange={(v) => patch({ energy: v as Scale5 | undefined })}
          />
        </div>
      ) : null}

      {stressOn ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-300">Estrés</p>
          <ScaleChips
            aria-label="Estrés"
            value={checkIn?.stress}
            options={STRESS_OPTIONS}
            onChange={(v) => patch({ stress: v as Scale5 | undefined })}
          />
        </div>
      ) : null}

      {measuresOn ? (
        <div className="space-y-3">
          <div className="flex items-center gap-1 text-sm font-medium text-slate-300">
            Medidas corporales
            <FieldHelp term="navyBf" label="Ayuda sobre grasa Navy" />
          </div>
          <CompactMetric
            id="waist"
            label="Cintura"
            unit="cm"
            mode="decimal"
            min={20}
            max={200}
            value={checkIn?.measures?.waistCm}
            onValueChange={(v) => patch({ measures: { ...checkIn?.measures, waistCm: v } })}
          />
          <div className="flex flex-wrap gap-2">
            <OptionalChip
              label="Pecho"
              active={showChest || checkIn?.measures?.chestCm != null}
              onClick={() => {
                const next = !(showChest || checkIn?.measures?.chestCm != null)
                setShowChest(next)
                if (!next) patch({ measures: { ...checkIn?.measures, chestCm: undefined } })
              }}
            />
            <OptionalChip
              label="Cadera"
              active={showHips || checkIn?.measures?.hipsCm != null}
              onClick={() => {
                const next = !(showHips || checkIn?.measures?.hipsCm != null)
                setShowHips(next)
                if (!next) patch({ measures: { ...checkIn?.measures, hipsCm: undefined } })
              }}
            />
            <OptionalChip
              label="Cuello"
              active={showNeck || checkIn?.measures?.neckCm != null}
              onClick={() => {
                const next = !(showNeck || checkIn?.measures?.neckCm != null)
                setShowNeck(next)
                if (!next) patch({ measures: { ...checkIn?.measures, neckCm: undefined } })
              }}
            />
            <OptionalChip
              label="Muslo"
              active={showThigh || checkIn?.measures?.thighCm != null}
              onClick={() => {
                const next = !(showThigh || checkIn?.measures?.thighCm != null)
                setShowThigh(next)
                if (!next) patch({ measures: { ...checkIn?.measures, thighCm: undefined } })
              }}
            />
          </div>
          {showChest || checkIn?.measures?.chestCm != null ? (
            <CompactMetric
              id="chest"
              label="Pecho"
              unit="cm"
              mode="decimal"
              min={20}
              max={200}
              value={checkIn?.measures?.chestCm}
              onValueChange={(v) => patch({ measures: { ...checkIn?.measures, chestCm: v } })}
            />
          ) : null}
          {showHips || checkIn?.measures?.hipsCm != null ? (
            <CompactMetric
              id="hips"
              label="Cadera"
              unit="cm"
              mode="decimal"
              min={20}
              max={200}
              value={checkIn?.measures?.hipsCm}
              onValueChange={(v) => patch({ measures: { ...checkIn?.measures, hipsCm: v } })}
            />
          ) : null}
          {showNeck || checkIn?.measures?.neckCm != null ? (
            <CompactMetric
              id="neck"
              label="Cuello"
              unit="cm"
              mode="decimal"
              min={10}
              max={80}
              value={checkIn?.measures?.neckCm}
              onValueChange={(v) => patch({ measures: { ...checkIn?.measures, neckCm: v } })}
            />
          ) : null}
          {showThigh || checkIn?.measures?.thighCm != null ? (
            <CompactMetric
              id="thigh"
              label="Muslo"
              unit="cm"
              mode="decimal"
              min={20}
              max={120}
              value={checkIn?.measures?.thighCm}
              onValueChange={(v) => patch({ measures: { ...checkIn?.measures, thighCm: v } })}
            />
          ) : null}
        </div>
      ) : null}

      {sorenessOn ? (
        <div className="space-y-3">
          <FilterChip
            active={checkIn?.restDay === true}
            onClick={() => patch({ restDay: checkIn?.restDay ? undefined : true })}
          >
            Hoy descanso
          </FilterChip>
          <p className="text-sm font-medium text-slate-300">Agujetas o molestias</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Grupos con molestias">
            {data.muscleGroups.map((group) => {
              const active = checkIn?.soreGroups?.includes(group) ?? false
              return (
                <FilterChip
                  key={group}
                  active={active}
                  onClick={() => {
                    const current = checkIn?.soreGroups ?? []
                    const next = active ? current.filter((g) => g !== group) : [...current, group]
                    patch({ soreGroups: next.length ? next : undefined })
                  }}
                >
                  {muscleGroupLabel(group)}
                </FilterChip>
              )
            })}
          </div>
        </div>
      ) : null}

      {showDate ? (
        <div>
          <label htmlFor="checkin-date" className="mb-1 block text-sm font-medium text-slate-400">
            Fecha
          </label>
          <Input id="checkin-date" type="date" value={date} onChange={(e) => onDateChange(e.target.value)} />
        </div>
      ) : null}
    </QuestionCard>
  )
}

function hasAnyMeasure(m?: BodyMeasures): boolean {
  if (!m) return false
  return Object.values(m).some((v) => v != null)
}

function HrvMetric({
  id,
  value,
  onValueChange,
}: {
  id: string
  value: number | undefined
  onValueChange: (n: number | undefined) => void
}) {
  return (
    <div>
      <div className="mb-1 flex items-center gap-1 text-sm font-medium text-slate-400">
        <label htmlFor={id}>HRV</label>
        <span className="font-normal text-slate-500">· ms</span>
        <FieldHelp term="hrv" label="Ayuda sobre HRV" />
      </div>
      <NumericInput
        id={id}
        mode="numeric"
        min={5}
        max={250}
        value={value}
        onValueChange={onValueChange}
        placeholder="—"
        className="text-lg font-semibold tabular-nums"
      />
    </div>
  )
}
