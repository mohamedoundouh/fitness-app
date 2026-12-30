import { useEffect, useMemo, useState } from 'react'
import { CalendarPlus, ChevronRight, Dumbbell, ListOrdered } from 'lucide-react'
import { useApp } from '../../context/useApp'
import { formatDisplayDate, todayIso, volumeForSession } from '../../lib/stats'
import { formatVolume } from '../../lib/numbers'
import { Button, Card, EmptyState, Input, SectionTitle } from '../ui'
import { ExerciseCatalog } from './ExerciseCatalog'
import { SessionDetail } from './SessionDetail'

export function GymTab({ onSessionOpen }: { onSessionOpen?: (open: boolean) => void }) {
  const { data, addSession } = useApp()
  const [pickDate, setPickDate] = useState(todayIso())
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [showCatalog, setShowCatalog] = useState(false)

  const sessions = useMemo(
    () => [...(data?.sessions ?? [])].sort((a, b) => b.date.localeCompare(a.date)),
    [data?.sessions],
  )

  const sessionOpen = Boolean(activeSessionId && data?.sessions.some((s) => s.id === activeSessionId))

  useEffect(() => {
    onSessionOpen?.(sessionOpen)
    return () => onSessionOpen?.(false)
  }, [sessionOpen, onSessionOpen])

  if (!data) return null

  if (activeSessionId) {
    const session = data.sessions.find((s) => s.id === activeSessionId)
    if (session) {
      return (
        <>
          <SessionDetail
            session={session}
            exercises={data.exercises}
            onBack={() => setActiveSessionId(null)}
            onOpenCatalog={() => setShowCatalog(true)}
          />
          {showCatalog && <ExerciseCatalog onClose={() => setShowCatalog(false)} />}
        </>
      )
    }
  }

  const openOrCreate = (date: string) => {
    if (!date) return
    const existing = data.sessions.find((s) => s.date === date)
    if (existing) {
      setActiveSessionId(existing.id)
      return
    }
    const id = addSession(date)
    setActiveSessionId(id)
  }

  const handleToday = () => {
    const today = todayIso()
    setPickDate(today)
    openOrCreate(today)
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <h2 className="text-xl font-bold tracking-tight text-white">¿Entrenaste hoy?</h2>
        <p className="text-sm text-slate-400">Abrimos el día y solo pedimos ejercicios, repeticiones y kilos.</p>
        <Button className="w-full" onClick={handleToday}>
          <Dumbbell className="h-5 w-5" />
          Sí, registrar hoy
        </Button>
        <Button variant="ghost" className="w-full text-slate-300" onClick={() => setShowDatePicker((v) => !v)}>
          <CalendarPlus className="h-5 w-5" />
          Otra fecha
        </Button>
        {showDatePicker ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              type="date"
              aria-label="Fecha del entreno"
              value={pickDate}
              onChange={(e) => setPickDate(e.target.value)}
            />
            <Button className="shrink-0" variant="secondary" onClick={() => openOrCreate(pickDate)}>
              Abrir día
            </Button>
          </div>
        ) : null}
      </Card>

      <div className="flex items-center justify-between gap-2">
        <SectionTitle>Historial</SectionTitle>
        <Button variant="ghost" className="text-sm" onClick={() => setShowCatalog(true)}>
          <ListOrdered className="h-4 w-4" />
          Catálogo
        </Button>
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          title="Sin entrenos aún"
          description="La única pregunta ahora: ¿entrenaste hoy? Luego anotas reps y kg."
          action={
            <Button className="w-full" onClick={handleToday}>
              Sí, registrar hoy
            </Button>
          }
        />
      ) : (
        <ul className="space-y-2">
          {sessions.map((s) => {
            const count = s.exercises.length
            const sets = s.exercises.reduce((n, e) => n + e.sets.length, 0)
            const volume = volumeForSession(s)
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setActiveSessionId(s.id)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-radius-lg border border-slate-700/60 bg-surface-elevated px-4 py-3 text-left transition hover:border-accent/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium capitalize text-slate-100">{formatDisplayDate(s.date)}</p>
                    <p className="text-sm text-slate-400">
                      {count === 0
                        ? 'Sin ejercicios'
                        : `${count} ejercicio${count > 1 ? 's' : ''} · ${sets} serie${sets === 1 ? '' : 's'}${
                            volume > 0 ? ` · ${formatVolume(volume)}` : ''
                          }`}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-500" aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {showCatalog && <ExerciseCatalog onClose={() => setShowCatalog(false)} />}
    </div>
  )
}
