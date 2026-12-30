import { useMemo, useState } from 'react'
import { CalendarDays, ChevronRight, LayoutList } from 'lucide-react'
import { useApp } from '../../context/useApp'
import {
  activeDaysForPrefs,
  isoDateForWeekday,
  pickExercisesForDay,
  routineTemplatesForProfile,
  templateById,
  weekdayLabel,
  type RoutineDayPlan,
} from '../../lib/routineEngine'
import { isTravelBodyweightMode, suggestBodyweightSession } from '../../lib/trainingEngine'
import type { RoutineTemplateId } from '../../lib/types'
import { Button, Card, SectionTitle, Sheet } from '../ui'
import { FadeIn, StaggerItem, StaggerList } from '../motion/MotionPrimitives'

export function RoutinesSection({
  onStartSession,
}: {
  onStartSession: (sessionId: string) => void
}) {
  const { data, updateRoutinePrefs, startRoutineDay } = useApp()
  const [pickTemplate, setPickTemplate] = useState(false)

  const prefs = data?.routinePrefs
  const template = prefs ? templateById(prefs.templateId) : null
  const days = useMemo(() => (prefs ? activeDaysForPrefs(prefs) : []), [prefs])
  const templateOptions = useMemo(
    () => routineTemplatesForProfile(data?.userProfile),
    [data?.userProfile],
  )
  const travelMode = isTravelBodyweightMode(data?.userProfile ?? undefined)
  if (!data?.userProfile?.onboardingComplete) return null

  const travelPicks = travelMode
    ? suggestBodyweightSession(data.exercises, data.userProfile)
    : []

  const chooseTemplate = (id: RoutineTemplateId) => {
    const tpl = templateById(id)
    updateRoutinePrefs({
      templateId: id,
      activeWeekdays: tpl.days.map((d) => d.weekday),
    })
    setPickTemplate(false)
  }

  const launchDay = (day: RoutineDayPlan) => {
    const date = isoDateForWeekday(day.weekday)
    const sessionId = startRoutineDay(date, day)
    onStartSession(sessionId)
  }

  return (
    <FadeIn className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <SectionTitle>Rutinas</SectionTitle>
        <Button variant="ghost" className="text-sm" onClick={() => setPickTemplate(true)}>
          <LayoutList className="h-4 w-4" />
          Plantilla
        </Button>
      </div>

      <Card className="space-y-3">
        {template ? (
          <>
            <p className="text-sm font-medium text-slate-200">{template.label}</p>
            <p className="text-sm text-slate-400">{template.description}</p>
            {travelMode ? (
              <p className="rounded-radius-md border border-accent/30 bg-accent/5 px-3 py-2 text-xs text-slate-300">
                Modo viaje (solo peso corporal): sesiones filtradas.
                {travelPicks.length
                  ? ` Sugerencia rápida: ${travelPicks.map((e) => e.name).slice(0, 4).join(', ')}…`
                  : ''}
              </p>
            ) : null}
            <StaggerList className="space-y-2">
              {days.map((day) => {
                const exercises = pickExercisesForDay(day, data.exercises, data.userProfile)
                const date = isoDateForWeekday(day.weekday)
                const existing = data.sessions.find((s) => s.date === date)
                const hasWork = (existing?.exercises.length ?? 0) > 0
                return (
                  <StaggerItem key={day.weekday}>
                    <button
                      type="button"
                      onClick={() => launchDay(day)}
                      className="flex min-h-11 w-full items-center gap-3 rounded-radius-md border border-slate-700/70 bg-slate-900/40 px-3 py-3 text-left transition hover:border-accent/40"
                    >
                      <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-radius-sm bg-slate-800 text-xs font-semibold uppercase text-accent">
                        <span>{weekdayLabel(day.weekday)}</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-slate-100">{day.title}</p>
                        <p className="text-sm text-slate-400">
                          {day.subtitle}
                          {exercises.length ? ` · ${exercises.length} ejercicios sugeridos` : ''}
                          {hasWork ? ' · sesión iniciada' : ''}
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
                    </button>
                  </StaggerItem>
                )
              })}
            </StaggerList>
          </>
        ) : (
          <p className="text-sm text-slate-400">Elige una plantilla para ver tu semana.</p>
        )}
        {!template ? (
          <Button className="w-full" onClick={() => setPickTemplate(true)}>
            <CalendarDays className="h-5 w-5" />
            Elegir rutina
          </Button>
        ) : null}
      </Card>

      {pickTemplate ? (
        <Sheet title="Plantillas de rutina" onClose={() => setPickTemplate(false)} size="auto">
          <div className="space-y-3">
            {templateOptions.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => chooseTemplate(tpl.id)}
                className="w-full rounded-radius-md border border-slate-700 bg-slate-900/50 p-4 text-left transition hover:border-accent/50"
              >
                <p className="font-semibold text-slate-100">{tpl.label}</p>
                <p className="mt-1 text-sm text-slate-400">{tpl.description}</p>
              </button>
            ))}
          </div>
        </Sheet>
      ) : null}
    </FadeIn>
  )
}