import { ArrowLeft, Dumbbell } from "lucide-react"
import { formatDisplayDate } from "../../lib/stats"
import type { GymSession } from "../../lib/types"
import { Button } from "../ui"

export function SessionToolbar({
  session,
  onBack,
}: {
  session: GymSession
  onBack: () => void
}) {
  const exerciseCount = session.exercises.length
  const setCount = session.exercises.reduce((n, e) => n + e.sets.length, 0)

  return (
    <div className="space-y-3">
      <Button variant="ghost" className="h-11 w-fit px-2 text-accent" onClick={onBack}>
        <ArrowLeft className="h-5 w-5" />
        Volver al historial
      </Button>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold capitalize text-white">{formatDisplayDate(session.date)}</h2>
          <p className="mt-1 text-sm text-slate-400">Registra repeticiones y peso por serie.</p>
        </div>
        <div className="flex h-11 min-w-11 items-center justify-center rounded-radius-md bg-surface-muted/80 text-accent" aria-hidden>
          <Dumbbell className="h-5 w-5" />
        </div>
      </div>
      <p className="text-xs text-slate-500">
        {exerciseCount} ejercicio{exerciseCount === 1 ? "" : "s"} · {setCount} serie{setCount === 1 ? "" : "s"}
      </p>
    </div>
  )
}
