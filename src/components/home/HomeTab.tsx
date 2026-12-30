import { subDays, format, parseISO, startOfWeek } from 'date-fns'
import { motion } from 'framer-motion'
import { useMemo } from 'react'
import {
  Activity,
  Apple,
  ChevronRight,
  Dumbbell,
  HeartPulse,
  LineChart,
  HardDrive,
  Sparkles,
} from 'lucide-react'
import { AdviceCard } from '../advice/AdviceCard'
import { StaggerItem, StaggerList } from '../motion/MotionPrimitives'
import { useApp } from '../../context/useApp'
import {
  gymHomeAdvice,
  recoveryAdvice,
  sessionsInCurrentWeek,
  THRESHOLDS,
  type AdviceItem,
} from '../../lib/advice'
import { filterSilencedAdvice } from '../../lib/advicePrefs'
import {
  RECOVERY_STATUS_LABEL,
  latestRecoveryFromCheckIns,
  shouldShowRecoveryAlert,
} from '../../lib/sleepRecovery'
import { formatWaterShort, glassesToMl, hasCheckInValues, mlToGlasses } from '../../lib/checkin'
import { healthLogForDate, checkInForDate, latestHealthLogWithWeight } from '../../lib/metrics'
import { formatVolume } from '../../lib/numbers'
import { todayIso, volumeForSession } from '../../lib/stats'
import type { TabNavigate } from '../BottomNav'
import { DumbbellAccent, MorningSunIcon } from '../illustrations/HomeIllustrations'
import { Card, ModuleHeader, QuickLinkCard } from '../ui'
import { ProgressBar, ProgressRing } from './ProgressRing'

const WATER_GOAL_ML = glassesToMl(8)

function timeGreeting(now = new Date()): string {
  const h = now.getHours()
  if (h < 12) return 'Buenos días'
  if (h < 20) return 'Buenas tardes'
  return 'Buenas noches'
}

function trainingDayStreak(sessions: { date: string }[], today = todayIso()): number {
  const dates = new Set(sessions.map((s) => s.date))
  let streak = 0
  let cursor = dates.has(today) ? today : format(subDays(parseISO(today), 1), 'yyyy-MM-dd')
  while (dates.has(cursor)) {
    streak++
    cursor = format(subDays(parseISO(cursor), 1), 'yyyy-MM-dd')
    if (streak > 400) break
  }
  return streak
}

function pickHeroInsight(items: AdviceItem[], missingCheckIn: boolean): AdviceItem | null {
  if (missingCheckIn) {
    return {
      id: 'home-missing-checkin',
      kind: 'recovery',
      title: 'Check-in de hoy pendiente',
      body: 'Un minuto en Salud: sueño, energía y agua ayudan a afinar consejos y gráficos.',
      source: 'Datos que ya usas en recuperación y nutrición',
      priority: 100,
    }
  }
  const visible = filterSilencedAdvice(items)
  if (visible.length === 0) return null
  return [...visible].sort((a, b) => b.priority - a.priority)[0]!
}

export function HomeTab({ onNavigate }: { onNavigate: TabNavigate }) {
  const { data } = useApp()
  const today = todayIso()

  const snapshot = useMemo(() => {
    if (!data) return null
    const weekSessions = sessionsInCurrentWeek(data.sessions)
    const weekDays = new Set(weekSessions.map((s) => s.date)).size
    const weekVolume = weekSessions.reduce((t, s) => t + volumeForSession(s), 0)
    const targetDays = data.userProfile?.daysPerWeek ?? 3
    const checkIn = checkInForDate(data.checkIns ?? [], today)
    const log = healthLogForDate(data.healthLogs, today)
    const weight = latestHealthLogWithWeight(data.healthLogs)?.weightKg
    const proteinGKg =
      log?.protein != null && weight != null && weight > 0 ? log.protein / weight : undefined

    const advicePool = [
      ...gymHomeAdvice(
        data.sessions,
        data.exercises,
        data.checkIns ?? [],
        data.userProfile,
        data.routinePrefs,
      ),
      ...recoveryAdvice(data.checkIns ?? [], data.healthLogs, weight, data.userProfile),
    ]

    const missingCheckIn = !checkIn || !hasCheckInValues(checkIn)
    const hero = pickHeroInsight(advicePool, missingCheckIn)

    const sleepHours = checkIn?.sleepHours
    const waterMl = checkIn?.waterMl ?? 0
    const recovery = latestRecoveryFromCheckIns(data.checkIns ?? [])
    const recoveryAlert = shouldShowRecoveryAlert(recovery, sleepHours)

    const recentVolumes = data.sessions
      .filter((s) => {
        try {
          const d = parseISO(s.date)
          const cutoff = subDays(new Date(), 28)
          return d >= cutoff
        } catch {
          return false
        }
      })
      .reduce((map, s) => {
        const w = format(startOfWeek(parseISO(s.date), { weekStartsOn: 1 }), 'yyyy-MM-dd')
        map.set(w, (map.get(w) ?? 0) + volumeForSession(s))
        return map
      }, new Map<string, number>())
    const peakVolume = Math.max(weekVolume, ...recentVolumes.values(), 1)

    return {
      name: data.userProfile?.displayName?.split(/\s+/)[0] ?? 'atleta',
      streak: trainingDayStreak(data.sessions),
      weekDays,
      targetDays,
      weekVolume,
      peakVolume,
      waterMl,
      sleepHours,
      proteinGKg,
      hero,
      recovery,
      recoveryAlert,
      hasSessionToday: weekSessions.some((s) => s.date === today),
    }
  }, [data, today])

  if (!data || !snapshot) return null

  const trainingProgress = snapshot.targetDays > 0 ? snapshot.weekDays / snapshot.targetDays : 0
  const volumeProgress = snapshot.peakVolume > 0 ? snapshot.weekVolume / snapshot.peakVolume : 0
  const waterProgress = snapshot.waterMl / WATER_GOAL_ML
  const sleepProgress =
    snapshot.sleepHours != null ? snapshot.sleepHours / THRESHOLDS.sleepMinHours : 0
  const proteinProgress =
    snapshot.proteinGKg != null ? snapshot.proteinGKg / THRESHOLDS.proteinGPerKgHypertrophy : 0

  return (
    <StaggerList className="space-y-4 pb-2">
      <StaggerItem>
        <Card className="relative overflow-hidden border-slate-600/40 bg-gradient-to-br from-slate-800/90 via-surface-elevated/95 to-slate-900/90 p-5">
          <div className="pointer-events-none absolute -right-4 -top-2 text-accent/30">
            <MorningSunIcon className="h-24 w-24" />
          </div>
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-400">{timeGreeting()}</p>
              <h2 className="mt-0.5 text-2xl font-bold tracking-tight text-white">{snapshot.name}</h2>
              <p className="mt-2 text-sm text-slate-400">
                {snapshot.streak > 0 ? (
                  <>
                    Racha de <span className="font-semibold text-accent">{snapshot.streak}</span> día
                    {snapshot.streak === 1 ? '' : 's'} de entreno
                  </>
                ) : (
                  'Empieza una racha registrando una sesión'
                )}
              </p>
            </div>
            <div className="rounded-radius-md border border-accent/25 bg-accent/10 px-3 py-2 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-accent">Semana</p>
              <p className="text-lg font-bold text-slate-50">
                {snapshot.weekDays}/{snapshot.targetDays}
              </p>
              <p className="text-[10px] text-slate-500">días</p>
            </div>
          </div>
        </Card>
      </StaggerItem>

      {snapshot.hero ? (
        <StaggerItem>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <Sparkles className="h-4 w-4 text-accent" aria-hidden />
              Insight de hoy
            </div>
            <AdviceCard item={snapshot.hero} />
          </div>
        </StaggerItem>
      ) : null}

      {snapshot.recoveryAlert ? (
        <StaggerItem>
          <Card className="border-violet-500/30 bg-violet-950/20 p-4">
            <p className="text-sm font-semibold text-violet-200">Recuperación</p>
            <p className="mt-1 text-sm text-slate-300">
              {snapshot.sleepHours != null && snapshot.sleepHours < THRESHOLDS.sleepMinHours
                ? `Sueño hoy por debajo de ${THRESHOLDS.sleepMinHours} h. `
                : ''}
              Estado: {RECOVERY_STATUS_LABEL[snapshot.recovery.status]}. Revisa Salud si quieres ajustar carga o
              hábitos.
            </p>
          </Card>
        </StaggerItem>
      ) : null}

      <StaggerItem>
        <ModuleHeader title="Tu semana" subtitle={formatVolume(snapshot.weekVolume)} />
        <Card className="space-y-4 p-4">
          <div className="flex flex-wrap justify-around gap-3">
            <ProgressRing
              value={trainingProgress}
              label="Entreno"
              sublabel={`${snapshot.weekDays} de ${snapshot.targetDays} días`}
            />
            <ProgressRing
              value={volumeProgress}
              label="Volumen"
              sublabel={formatVolume(snapshot.weekVolume)}
              color="var(--color-chart-volume)"
            />
          </div>
          <div className="space-y-3 border-t border-slate-700/60 pt-3">
            <ProgressBar
              value={waterProgress}
              label="Agua hoy"
              detail={
                snapshot.waterMl > 0
                  ? formatWaterShort(snapshot.waterMl)
                  : `${mlToGlasses(WATER_GOAL_ML)} vasos meta`
              }
              color="var(--color-chart-volume)"
            />
            <ProgressBar
              value={sleepProgress}
              label="Sueño"
              detail={
                snapshot.sleepHours != null
                  ? `${snapshot.sleepHours.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h`
                  : '≥7 h recomendadas'
              }
              color="#a78bfa"
            />
            <ProgressBar
              value={proteinProgress}
              label="Proteína"
              detail={
                snapshot.proteinGKg != null
                  ? `${snapshot.proteinGKg.toLocaleString('es-ES', { maximumFractionDigits: 1 })} g/kg`
                  : 'Registra en Nutrición'
              }
              color="var(--color-macro-protein)"
            />
          </div>
        </Card>
      </StaggerItem>

      <StaggerItem>
        <ModuleHeader title="Acceso rápido" />
        <div className="grid grid-cols-2 gap-3">
          <QuickLinkCard
            icon={<Dumbbell className="h-5 w-5" />}
            title={snapshot.hasSessionToday ? 'Seguir entreno' : 'Nueva sesión'}
            hint="Gimnasio"
            accent={<DumbbellAccent className="h-8 w-12 text-accent/40" />}
            onClick={() => onNavigate('gym')}
          />
          <QuickLinkCard
            icon={<Apple className="h-5 w-5" />}
            title="Nutrición"
            hint="Agua y macros"
            onClick={() => onNavigate('nutrition')}
          />
          <QuickLinkCard
            icon={<HeartPulse className="h-5 w-5" />}
            title="Check-in"
            hint="Salud y hábitos"
            onClick={() => onNavigate('salud')}
          />
          <QuickLinkCard
            icon={<LineChart className="h-5 w-5" />}
            title="Progreso"
            hint="Gráficos y KPIs"
            onClick={() => onNavigate('stats')}
          />
          <QuickLinkCard
            icon={<HardDrive className="h-5 w-5" />}
            title="Copia de seguridad"
            hint="Exportar JSON"
            onClick={() => onNavigate('salud', { scrollToId: 'data-backup-section' })}
          />
        </div>
      </StaggerItem>

      <StaggerItem>
        <motion.button
          type="button"
          onClick={() => onNavigate('stats')}
          className="flex w-full items-center justify-between rounded-radius-md border border-slate-700/80 bg-slate-900/40 px-4 py-3 text-left text-sm text-slate-300 transition hover:border-slate-600 hover:bg-slate-800/50"
          whileTap={{ scale: 0.98 }}
        >
          <span className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-accent" aria-hidden />
            Ver tendencias en Progreso
          </span>
          <ChevronRight className="h-4 w-4 text-slate-500" aria-hidden />
        </motion.button>
      </StaggerItem>
    </StaggerList>
  )
}