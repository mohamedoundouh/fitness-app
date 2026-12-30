import { useEffect, useState } from 'react'
import { Button } from '../ui'

export function RestTimerBar({
  endsAtMs,
  onSkip,
}: {
  endsAtMs: number
  onSkip: () => void
}) {
  const [remainingSec, setRemainingSec] = useState(() => Math.max(0, Math.ceil((endsAtMs - Date.now()) / 1000)))

  useEffect(() => {
    const tick = () => setRemainingSec(Math.max(0, Math.ceil((endsAtMs - Date.now()) / 1000)))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [endsAtMs])

  if (remainingSec <= 0) return null

  return (
    <div
      className="flex items-center justify-between gap-2 rounded-radius-md border border-slate-600 bg-slate-900/80 px-3 py-2"
      role="status"
      aria-live="polite"
      aria-label={`Descanso entre series: ${remainingSec} segundos`}
    >
      <p className="text-sm text-slate-200">
        Descanso <span className="font-semibold tabular-nums text-accent">{remainingSec}s</span>
      </p>
      <Button variant="ghost" className="h-9 min-h-9 px-3 text-sm" onClick={onSkip}>
        Saltar
      </Button>
    </div>
  )
}