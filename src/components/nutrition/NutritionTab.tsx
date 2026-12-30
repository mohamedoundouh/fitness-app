import { useMemo, useState, type ReactNode } from 'react'
import {
  Apple,
  Droplets,
  Flame,
  Beef,
  Plus,
  Trash2,
  Pill,
  Activity,
  UserRound,
  BookOpen,
} from 'lucide-react'
import { useApp } from '../../context/useApp'
import { GLASS_ML, formatWaterShort, hasCheckInValues, mlToGlasses } from '../../lib/checkin'
import { checkInForDate, healthLogForDate, latestHealthLogWithWeight } from '../../lib/metrics'
import { ageFromBirthYear, estimateMetabolism } from '../../lib/metabolism'
import { expertCalorieGoalDetail, plainCalorieGoalSummary } from '../../lib/calorieGoal'
import { quickMealFromCatalogItem, type FoodCatalogItem } from '../../lib/foodCatalog'
import { aggregateDayNutrition, macroProgress } from '../../lib/nutrition'
import { todayIso } from '../../lib/stats'
import { isExpertUi } from '../../lib/uiMode'
import { FieldHelp } from '../help/FieldHelp'
import type { MetabolicSex, SupplementKind, SupplementSchedule } from '../../lib/types'
import { ProgressBar } from '../home/ProgressRing'
import { NutritionBowlIcon, WaterDropIcon } from '../illustrations/HomeIllustrations'
import { FadeIn } from '../motion/MotionPrimitives'
import {
  Button,
  Card,
  EmptyState,
  FilterChip,
  IconButton,
  Input,
  Label,
  ModuleHeader,
  NumericInput,
} from '../ui'
import { PickFoodModal } from './PickFoodModal'

const KIND_LABEL: Record<SupplementKind, string> = {
  vitamin: 'Vitamina',
  mineral: 'Mineral',
  protein: 'Proteína',
  creatine: 'Creatina',
  omega3: 'Omega-3',
  other: 'Otro',
}

const SCHEDULE_LABEL: Record<SupplementSchedule, string> = {
  morning: 'Mañana',
  midday: 'Mediodía',
  evening: 'Tarde',
  workout: 'Entreno',
  bedtime: 'Noche',
}

export function NutritionTab({ onGoSalud }: { onGoSalud?: () => void }) {
  const {
    data,
    updateProfile,
    addQuickMeal,
    removeQuickMeal,
    upsertSupplement,
    deleteSupplement,
    toggleSupplementTaken,
    showFlash,
  } = useApp()
  const today = todayIso()

  const [mealName, setMealName] = useState('')
  const [mealKcal, setMealKcal] = useState<number | undefined>(undefined)
  const [mealP, setMealP] = useState<number | undefined>(undefined)
  const [mealC, setMealC] = useState<number | undefined>(undefined)
  const [mealF, setMealF] = useState<number | undefined>(undefined)

  const [supName, setSupName] = useState('')
  const [supDose, setSupDose] = useState('')
  const [supKind, setSupKind] = useState<SupplementKind>('other')
  const [supSchedule, setSupSchedule] = useState<SupplementSchedule>('morning')
  const [catalogOpen, setCatalogOpen] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)

  const snapshot = useMemo(() => {
    if (!data) return null
    const log = healthLogForDate(data.healthLogs, today)
    const checkIn = checkInForDate(data.checkIns ?? [], today)
    const totals = aggregateDayNutrition(log)
    const weight =
      log?.weightKg ?? latestHealthLogWithWeight(data.healthLogs)?.weightKg ?? undefined
    const ageYears =
      data.profile.birthYear != null ? ageFromBirthYear(data.profile.birthYear) : undefined
    const metabolism = estimateMetabolism({
      weightKg: weight,
      heightCm: data.profile.heightCm,
      ageYears,
      sex: data.profile.sex,
      activityLevel: checkIn?.activityLevel,
      goal: data.userProfile?.goal,
    })
    const takenToday = new Set(
      data.supplementDayLogs?.find((row) => row.date === today)?.takenSupplementIds ?? [],
    )
    const waterMl = checkIn?.waterMl
    const hasContent =
      totals.calories > 0 ||
      totals.protein > 0 ||
      waterMl != null ||
      (log?.quickMeals?.length ?? 0) > 0 ||
      (data.supplements?.length ?? 0) > 0 ||
      metabolism.bmr != null
    return {
      log,
      checkIn,
      totals,
      metabolism,
      weight,
      waterMl,
      takenToday,
      supplements: data.supplements ?? [],
      hasContent,
    }
  }, [data, today])

  if (!data || !snapshot) return null

  const expertUi = isExpertUi(data.userProfile)

  const addMeal = () => {
    const name = mealName.trim()
    if (!name) {
      showFlash('Pon un nombre a la comida.', 'error')
      return
    }
    if (mealKcal == null || mealKcal <= 0) {
      showFlash('Indica las kcal de la comida.', 'error')
      return
    }
    addQuickMeal(today, {
      name,
      calories: mealKcal,
      protein: mealP,
      carbs: mealC,
      fat: mealF,
    })
    setMealName('')
    setMealKcal(undefined)
    setMealP(undefined)
    setMealC(undefined)
    setMealF(undefined)
    showFlash('Comida añadida')
  }

  const addSupplement = () => {
    const name = supName.trim()
    const dose = supDose.trim()
    if (!name || !dose) {
      showFlash('Nombre y dosis del suplemento.', 'error')
      return
    }
    upsertSupplement({ name, dose, kind: supKind, schedule: supSchedule })
    setSupName('')
    setSupDose('')
    showFlash('Suplemento guardado')
  }

  const targets = snapshot.metabolism.targets
  const calProgress = macroProgress(snapshot.totals.calories, targets?.calories)
  const proteinProgress = macroProgress(snapshot.totals.protein, targets?.proteinG)

  const calorieGoalCopy =
    snapshot.metabolism.tdee != null && targets
      ? plainCalorieGoalSummary(
          data.userProfile?.goal,
          snapshot.metabolism.tdee,
          targets.calories,
        )
      : null

  const pickCatalogFood = (item: FoodCatalogItem) => {
    const meal = quickMealFromCatalogItem(item)
    if (!meal) {
      showFlash('No se pudo calcular la porción.', 'error')
      return
    }
    addQuickMeal(today, meal)
    setCatalogOpen(false)
    showFlash('Comida añadida (aprox.)')
  }

  const needsOnboarding =
    !snapshot.hasContent &&
    snapshot.metabolism.missing.filter((m) => m !== 'height').length >= 3

  if (needsOnboarding) {
    return (
      <FadeIn>
        <EmptyState
          title="Nutrición de hoy"
          description="Completa sexo y año de nacimiento abajo, y anota peso en Salud, para estimar tu TMB y objetivos."
          icon={<NutritionBowlIcon className="mx-auto h-20 w-24 text-slate-600" />}
          action={
            onGoSalud ? (
              <Button className="w-full" onClick={onGoSalud}>
                Ir a Salud
              </Button>
            ) : null
          }
        />
        <MetabolicProfileCard
          sex={data.profile.sex}
          birthYear={data.profile.birthYear}
          missing={snapshot.metabolism.missing}
          onSex={(sex) => updateProfile({ sex })}
          onBirthYear={(birthYear) => updateProfile({ birthYear })}
        />
      </FadeIn>
    )
  }

  const glasses = snapshot.waterMl != null ? mlToGlasses(snapshot.waterMl) : null
  const goalGlasses = mlToGlasses(GLASS_ML * 8)

  return (
    <FadeIn className="space-y-4">
      <ModuleHeader
        title="Nutrición de hoy"
        subtitle="Metabolismo, comidas rápidas y suplementos"
      />

      <MetabolicProfileCard
        sex={data.profile.sex}
        birthYear={data.profile.birthYear}
        missing={snapshot.metabolism.missing}
        onSex={(sex) => updateProfile({ sex })}
        onBirthYear={(birthYear) => updateProfile({ birthYear })}
      />

      {snapshot.metabolism.bmr != null ? (
        <Card className="space-y-3 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Activity className="h-4 w-4 text-accent" aria-hidden />
            Metabolismo estimado
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <StatPill label="TMB" value={`${snapshot.metabolism.bmr} kcal`} helpTerm="tmb" />
            <StatPill label="TDEE" value={`${snapshot.metabolism.tdee} kcal`} helpTerm="tdee" />
          </div>
          {targets && calorieGoalCopy ? (
            <div className="space-y-2 text-xs text-slate-400">
              {expertUi ? (
                <p className="flex items-start gap-0.5 text-slate-500">
                  {expertCalorieGoalDetail(
                    data.userProfile?.goal,
                    snapshot.metabolism.tdee!,
                    targets.calories,
                    snapshot.metabolism.bmr,
                  )}
                  <FieldHelp term="calorieGoal" className="-mr-1 shrink-0" />
                </p>
              ) : (
                <>
                  <p className="font-medium text-slate-300">{calorieGoalCopy.headline}</p>
                  {calorieGoalCopy.detail ? <p className="text-slate-500">{calorieGoalCopy.detail}</p> : null}
                </>
              )}
              <p className="text-slate-500">
                Macros orientativas: {targets.proteinG} g P · {targets.carbsG} g C · {targets.fatG} g G
              </p>
            </div>
          ) : null}
        </Card>
      ) : (
        <Card className="p-4 text-sm text-slate-400">
          Añade peso (Salud), actividad en el check-in de hoy y datos de perfil para ver TMB/TDEE.
        </Card>
      )}

      <Card className="relative overflow-hidden p-4">
        <div className="pointer-events-none absolute right-2 top-1 text-sky-400/25">
          <WaterDropIcon className="h-16 w-16" />
        </div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Droplets className="h-4 w-4 text-sky-400" aria-hidden />
          Agua
        </h3>
        {snapshot.waterMl != null ? (
          <p className="mt-2 text-2xl font-bold text-white">{formatWaterShort(snapshot.waterMl)}</p>
        ) : (
          <p className="mt-2 text-sm text-slate-400">Sin agua en el check-in de hoy.</p>
        )}
        {glasses != null ? (
          <p className="mt-1 text-xs text-slate-500">
            Meta orientativa: {goalGlasses} vasos ({(goalGlasses * GLASS_ML) / 1000} L)
          </p>
        ) : null}
      </Card>

      <Card className="space-y-4 p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Apple className="h-4 w-4 text-accent" aria-hidden />
          Ingesta vs objetivo
        </h3>
        {targets ? (
          <div className="space-y-3">
            <ProgressBar
              label="Calorías"
              detail={`${Math.round(snapshot.totals.calories)} / ${targets.calories} kcal`}
              value={calProgress ?? 0}
              color="var(--color-chart-calories)"
            />
            <ProgressBar
              label="Proteína"
              detail={`${Math.round(snapshot.totals.protein)} / ${targets.proteinG} g`}
              value={proteinProgress ?? 0}
              color="var(--color-macro-protein)"
            />
            <ProgressBar
              label="Carbos"
              detail={`${Math.round(snapshot.totals.carbs)} / ${targets.carbsG} g`}
              value={macroProgress(snapshot.totals.carbs, targets.carbsG) ?? 0}
            />
            <ProgressBar
              label="Grasa"
              detail={`${Math.round(snapshot.totals.fat)} / ${targets.fatG} g`}
              value={macroProgress(snapshot.totals.fat, targets.fatG) ?? 0}
            />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <MacroTile
              icon={<Flame className="h-4 w-4 text-chart-calories" />}
              label="Calorías"
              value={`${Math.round(snapshot.totals.calories)} kcal`}
            />
            <MacroTile
              icon={<Beef className="h-4 w-4 text-macro-protein" />}
              label="Proteína"
              value={`${Math.round(snapshot.totals.protein)} g`}
            />
            <MacroTile label="Carbos" value={`${Math.round(snapshot.totals.carbs)} g`} muted />
            <MacroTile label="Grasa" value={`${Math.round(snapshot.totals.fat)} g`} muted />
          </div>
        )}
        {snapshot.log?.calories != null && (snapshot.log.quickMeals?.length ?? 0) > 0 ? (
          <p className="text-[11px] text-slate-500">
            Totales = registro de Salud + {snapshot.log.quickMeals!.length} comida(s) rápida(s).
          </p>
        ) : null}
      </Card>

      <Card className="space-y-3 p-4">
        <h3 className="text-sm font-semibold text-slate-200">Comida rápida</h3>
        <Button type="button" className="w-full gap-2" onClick={() => setCatalogOpen(true)}>
          <BookOpen className="h-4 w-4" aria-hidden />
          Elegir del catálogo
        </Button>
        {!manualOpen ? (
          <button
            type="button"
            className="w-full text-center text-xs text-slate-500 underline-offset-2 hover:text-slate-400 hover:underline"
            onClick={() => setManualOpen(true)}
          >
            Entrada manual de macros
          </button>
        ) : (
          <form
            className="space-y-2 border-t border-slate-800 pt-3"
            onSubmit={(e) => {
              e.preventDefault()
              addMeal()
            }}
          >
            <Label htmlFor="meal-name">Nombre</Label>
            <Input
              id="meal-name"
              placeholder="Ej. Batido post-entreno"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Field>
                <Label htmlFor="meal-kcal">kcal</Label>
                <NumericInput id="meal-kcal" value={mealKcal} onValueChange={setMealKcal} />
              </Field>
              <Field>
                <Label htmlFor="meal-p">P (g)</Label>
                <NumericInput id="meal-p" value={mealP} onValueChange={setMealP} />
              </Field>
              <Field>
                <Label htmlFor="meal-c">C (g)</Label>
                <NumericInput id="meal-c" value={mealC} onValueChange={setMealC} />
              </Field>
              <Field>
                <Label htmlFor="meal-f">G (g)</Label>
                <NumericInput id="meal-f" value={mealF} onValueChange={setMealF} />
              </Field>
            </div>
            <Button type="button" className="w-full gap-2" onClick={addMeal}>
              <Plus className="h-4 w-4" aria-hidden />
              Añadir comida manual
            </Button>
          </form>
        )}
        {(snapshot.log?.quickMeals?.length ?? 0) > 0 ? (
          <ul className="divide-y divide-slate-800 rounded-radius-md border border-slate-800">
            {snapshot.log!.quickMeals!.map((meal) => (
              <li key={meal.id} className="flex items-center justify-between gap-2 px-3 py-2 text-sm">
                <div>
                  <p className="flex flex-wrap items-center gap-1.5 font-medium text-slate-100">
                    {meal.name}
                    {meal.approximate ? (
                      <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-amber-200/90">
                        aprox.
                      </span>
                    ) : null}
                  </p>
                  <p className="text-xs text-slate-500">
                    {Math.round(meal.calories)} kcal
                    {meal.protein != null ? ` · ${Math.round(meal.protein)} g P` : ''}
                  </p>
                </div>
                <IconButton
                  label={`Quitar ${meal.name}`}
                  className="h-9 w-9 min-h-9 min-w-9 px-0"
                  onClick={() => removeQuickMeal(today, meal.id)}
                >
                  <Trash2 className="h-4 w-4 text-slate-500" />
                </IconButton>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-500">Sin comidas rápidas hoy.</p>
        )}
      </Card>

      {expertUi ? (
      <Card className="space-y-3 p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Pill className="h-4 w-4 text-violet-400" aria-hidden />
          Suplementos
        </h3>
        <Field>
          <Label htmlFor="sup-name">Nombre</Label>
          <Input id="sup-name" value={supName} onChange={(e) => setSupName(e.target.value)} />
        </Field>
        <Field>
          <Label htmlFor="sup-dose">Dosis</Label>
          <Input id="sup-dose" placeholder="Ej. 5 g" value={supDose} onChange={(e) => setSupDose(e.target.value)} />
        </Field>
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Tipo</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(KIND_LABEL) as SupplementKind[]).map((k) => (
              <FilterChip key={k} active={supKind === k} onClick={() => setSupKind(k)}>
                {KIND_LABEL[k]}
              </FilterChip>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Horario</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(SCHEDULE_LABEL) as SupplementSchedule[]).map((s) => (
              <FilterChip key={s} active={supSchedule === s} onClick={() => setSupSchedule(s)}>
                {SCHEDULE_LABEL[s]}
              </FilterChip>
            ))}
          </div>
        </div>
        <Button type="button" variant="secondary" className="w-full" onClick={addSupplement}>
          Guardar suplemento
        </Button>
        {snapshot.supplements.length > 0 ? (
          <ul className="space-y-2">
            {snapshot.supplements.map((sup) => {
              const taken = snapshot.takenToday.has(sup.id)
              return (
                <li
                  key={sup.id}
                  className="flex items-center gap-2 rounded-radius-md border border-slate-800 bg-slate-900/40 px-3 py-2"
                >
                  <button
                    type="button"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs ${
                      taken
                        ? 'border-accent bg-accent/20 text-accent'
                        : 'border-slate-600 text-slate-500'
                    }`}
                    aria-pressed={taken}
                    aria-label={taken ? 'Marcar como no tomado' : 'Marcar como tomado hoy'}
                    onClick={() => toggleSupplementTaken(today, sup.id)}
                  >
                    {taken ? '✓' : ''}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-100">{sup.name}</p>
                    <p className="text-xs text-slate-500">
                      {KIND_LABEL[sup.kind]} · {sup.dose} · {SCHEDULE_LABEL[sup.schedule]}
                    </p>
                  </div>
                  <IconButton
                    label={`Eliminar ${sup.name}`}
                    className="h-9 w-9 min-h-9 min-w-9 px-0"
                    onClick={() => deleteSupplement(sup.id)}
                  >
                    <Trash2 className="h-4 w-4 text-slate-500" />
                  </IconButton>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-xs text-slate-500">Aún no tienes suplementos guardados.</p>
        )}
      </Card>
      ) : null}

      {snapshot.checkIn && hasCheckInValues(snapshot.checkIn) ? (
        <p className="text-center text-[11px] text-slate-500">
          Actividad del check-in de hoy usada en el factor TDEE.
        </p>
      ) : null}

      {catalogOpen ? (
        <PickFoodModal onClose={() => setCatalogOpen(false)} onPick={pickCatalogFood} />
      ) : null}
    </FadeIn>
  )
}

function MetabolicProfileCard({
  sex,
  birthYear,
  missing,
  onSex,
  onBirthYear,
}: {
  sex?: MetabolicSex
  birthYear?: number
  missing: string[]
  onSex: (sex: MetabolicSex) => void
  onBirthYear: (year: number | undefined) => void
}) {
  if (!missing.includes('sex') && !missing.includes('age') && sex && birthYear) return null
  return (
    <Card className="space-y-3 p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
        <UserRound className="h-4 w-4 text-accent" aria-hidden />
        Perfil metabólico
      </h3>
      <Field>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Sexo (TMB)</p>
        <div className="flex gap-2">
          <FilterChip active={sex === 'female'} onClick={() => onSex('female')}>
            Mujer
          </FilterChip>
          <FilterChip active={sex === 'male'} onClick={() => onSex('male')}>
            Hombre
          </FilterChip>
        </div>
      </Field>
      <Field>
        <Label htmlFor="birth-year">Año de nacimiento</Label>
        <Input
          id="birth-year"
          type="number"
          inputMode="numeric"
          placeholder="Ej. 1990"
          value={birthYear ?? ''}
          onChange={(e) => {
            const v = e.target.value
            onBirthYear(v === '' ? undefined : Number(v))
          }}
        />
      </Field>
    </Card>
  )
}

function StatPill({
  label,
  value,
  helpTerm,
}: {
  label: string
  value: string
  helpTerm?: 'tmb' | 'tdee'
}) {
  return (
    <div className="rounded-radius-md border border-slate-800 bg-slate-900/50 px-3 py-2">
      <p className="flex items-center gap-0.5 text-xs text-slate-500">
        {label}
        {helpTerm ? <FieldHelp term={helpTerm} className="-mr-1" /> : null}
      </p>
      <p className="text-sm font-semibold text-slate-100">{value}</p>
    </div>
  )
}

function MacroTile({
  icon,
  label,
  value,
  muted,
}: {
  icon?: ReactNode
  label: string
  value: string
  muted?: boolean
}) {
  return (
    <div
      className={`rounded-radius-md border px-3 py-2.5 ${
        muted ? 'border-slate-700/70 bg-slate-900/50' : 'border-accent/20 bg-accent/5'
      }`}
    >
      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
        {icon}
        {label}
      </div>
      <p className="mt-1 text-lg font-semibold text-slate-100">{value}</p>
    </div>
  )
}

function Field({ children }: { children: ReactNode }) {
  return <div>{children}</div>
}