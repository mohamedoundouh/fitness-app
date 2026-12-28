import { useMemo, useState } from 'react'
import { CalendarDays, ChevronRight, ListOrdered } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { formatDisplayDate, todayIso } from '../../lib/stats'
import { Button, Card, EmptyState, Input, SectionTitle } from '../ui'
import { ExerciseCatalog } from './ExerciseCatalog'
import { SessionDetail } from './SessionDetail'

interface GymTabProps {
  onSessionViewChange?: (inSession: boolean) => void
}

export function GymTab({ onSessionViewChange }: GymTabProps) {
  const { data, addSession } = useApp()
  const [pickDate, setPickDate] = useState(todayIso())
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)
  const [showCatalog, setShowCatalog] = useState(false)
  const [showOtherDate, setShowOtherDate] = useState(false)

  const sessions = useMemo(
    () => [...(data?.sessions ?? [])].sort((a, b) => b.date.localeCompare(a.date)),
    [data?.sessions],
  )

  const openSession = (id: string) => {
    setActiveSessionId(id)
    onSessionViewChange?.(true)
  }

  const closeSession = () => {
    setActiveSessionId(null)
    onSessionViewChange?.(false)
  }

  if (!data) return null

  if (activeSessionId) {
    const session = data.sessions.find((s) => s.id === activeSessionId)
    if (session) {
      return (
        <>
          <SessionDetail
            session={session}
            exercises={data.exercises}
            onBack={closeSession}
            onOpenCatalog={() => setShowCatalog(true)}
          />
          {showCatalog ? <ExerciseCatalog onClose={() => setShowCatalog(false)} /> : null}
        </>
      )
    }
  }

  const handleToday = () => {
    const today = todayIso()
    setPickDate(today)
    const existing = data.sessions.find((s) => s.date === today)
    if (existing) {
      openSession(existing.id)
      return
    }
    const id = addSession(today)
    openSession(id)
  }

  const handleOtherDate = () => {
    const existing = data.sessions.find((s) => s.date === pickDate)
    if (existing) {
      openSession(existing.id)
      return
    }
    const id = addSession(pickDate)
    openSession(id)
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-3">
        <SectionTitle>Nuevo día de entreno</SectionTitle>
        <Button className="w-full" onClick={handleToday}>
          Registrar hoy
        </Button>
        <Button variant="secondary" className="w-full" onClick={() => setShowOtherDate((v) => !v)}>
          <CalendarDays className="h-5 w-5" />
          Otra fecha
        </Button>
        {showOtherDate ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input type="date" value={pickDate} onChange={(e) => setPickDate(e.target.value)} />
            <Button variant="secondary" className="shrink-0" onClick={handleOtherDate}>
              Abrir fecha
            </Button>
          </div>
        ) : null}
      </Card>

      <div className="flex items-center justify-between">
        <SectionTitle>Historial</SectionTitle>
        <Button variant="ghost" className="min-h-11 text-sm" onClick={() => setShowCatalog(true)}>
          <ListOrdered className="h-4 w-4" />
          Catálogo
        </Button>
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          title="Sin entrenos aún"
          description="Registra tu primer día para anotar series, repeticiones y peso."
          actionLabel="Registrar hoy"
          onAction={handleToday}
        />
      ) : (
        <ul className="space-y-2">
          {sessions.map((s) => {
            const count = s.exercises.length
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => openSession(s.id)}
                  className="flex min-h-11 w-full items-center gap-3 rounded-2xl border border-slate-700/60 bg-surface-elevated px-4 py-3 text-left transition hover:border-accent/40"
                >
                  <div className="flex-1">
                    <p className="font-medium capitalize text-slate-100">{formatDisplayDate(s.date)}</p>
                    <p className="text-sm text-slate-400">
                      {count === 0 ? 'Sin ejercicios' : `${count} ejercicio${count > 1 ? 's' : ''}`}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-500" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {showCatalog ? <ExerciseCatalog onClose={() => setShowCatalog(false)} /> : null}
    </div>
  )
}