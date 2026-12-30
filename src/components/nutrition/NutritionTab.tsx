import { useMemo, type ReactNode } from 'react'
import { Apple, Droplets, Flame, Beef } from 'lucide-react'
import { useApp } from '../../context/useApp'
import { GLASS_ML, formatWaterShort, hasCheckInValues, mlToGlasses } from '../../lib/checkin'
import { checkInForDate, healthLogForDate } from '../../lib/metrics'
import { todayIso } from '../../lib/stats'
import { NutritionBowlIcon, WaterDropIcon } from '../illustrations/HomeIllustrations'
import { FadeIn } from '../motion/MotionPrimitives'
import { Button, Card, EmptyState, ModuleHeader } from '../ui'
export function NutritionTab({ onGoSalud }: { onGoSalud?: () => void }) {
  const { data } = useApp()
  const today = todayIso()

  const day = useMemo(() => {
    if (!data) return null
    const log = healthLogForDate(data.healthLogs, today)
    const checkIn = checkInForDate(data.checkIns ?? [], today)
    const waterMl = checkIn?.waterMl
    const hasMacros =
      log?.calories != null || log?.protein != null || log?.carbs != null || log?.fat != null
    const hasAny = hasMacros || waterMl != null
    return { log, checkIn, waterMl, hasAny, hasMacros }
  }, [data, today])

  if (!data || !day) return null

  if (!day.hasAny) {
    return (
      <FadeIn>
        <EmptyState
          title="Nutrición de hoy"
          description="Fase 3 ampliará esta vista. Mientras tanto, anota agua en el check-in y calorías/macros en el registro de salud."
          icon={<NutritionBowlIcon className="mx-auto h-20 w-24 text-slate-600" />}
          action={
            onGoSalud ? (
              <Button className="w-full" onClick={onGoSalud}>
                Ir a Salud y registrar
              </Button>
            ) : null
          }
        />
      </FadeIn>
    )
  }

  const glasses = day.waterMl != null ? mlToGlasses(day.waterMl) : null
  const goalGlasses = mlToGlasses(GLASS_ML * 8)

  return (
    <FadeIn className="space-y-4">
      <ModuleHeader
        title="Hoy en nutrición"
        subtitle="Vista previa · datos reales de tu registro"
      />
      <Card className="relative overflow-hidden p-4">
        <div className="pointer-events-none absolute right-2 top-1 text-sky-400/25">
          <WaterDropIcon className="h-16 w-16" />
        </div>
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Droplets className="h-4 w-4 text-sky-400" aria-hidden />
          Agua
        </h3>
        {day.waterMl != null ? (
          <p className="mt-2 text-2xl font-bold text-white">{formatWaterShort(day.waterMl)}</p>
        ) : (
          <p className="mt-2 text-sm text-slate-400">Sin agua en el check-in de hoy.</p>
        )}
        {glasses != null ? (
          <p className="mt-1 text-xs text-slate-500">
            Meta orientativa: {goalGlasses} vasos ({(goalGlasses * GLASS_ML) / 1000} L)
          </p>
        ) : null}
      </Card>

      <Card className="space-y-3 p-4">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <Apple className="h-4 w-4 text-accent" aria-hidden />
          Macros y energía
        </h3>
        {day.hasMacros && day.log ? (
          <div className="grid grid-cols-2 gap-3">
            <MacroTile
              icon={<Flame className="h-4 w-4 text-chart-calories" />}
              label="Calorías"
              value={day.log.calories != null ? `${Math.round(day.log.calories)} kcal` : '—'}
            />
            <MacroTile
              icon={<Beef className="h-4 w-4 text-macro-protein" />}
              label="Proteína"
              value={day.log.protein != null ? `${Math.round(day.log.protein)} g` : '—'}
            />
            <MacroTile
              label="Carbos"
              value={day.log.carbs != null ? `${Math.round(day.log.carbs)} g` : '—'}
              muted
            />
            <MacroTile
              label="Grasa"
              value={day.log.fat != null ? `${Math.round(day.log.fat)} g` : '—'}
              muted
            />
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            Añade calorías y macros en el historial de Salud (misma fecha que hoy).
          </p>
        )}
      </Card>

      {day.checkIn && hasCheckInValues(day.checkIn) ? (
        <p className="text-center text-[11px] text-slate-500">
          Check-in de hoy enlazado. Más detalle en fases siguientes.
        </p>
      ) : null}
    </FadeIn>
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