import { motion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { Button, Card } from '../ui'

const PHASES = [
  { key: 'inhale', label: 'Inhala', seconds: 4 },
  { key: 'hold1', label: 'Mantén', seconds: 4 },
  { key: 'exhale', label: 'Exhala', seconds: 4 },
  { key: 'hold2', label: 'Pausa', seconds: 4 },
] as const

export function BreathingExercise({ onCompleteMinutes }: { onCompleteMinutes?: (minutes: number) => void }) {
  const reduced = useReducedMotion()
  const [running, setRunning] = useState(false)
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState<number>(PHASES[0]!.seconds)
  const [cycles, setCycles] = useState(0)

  const phase = PHASES[phaseIndex]!
  const scale = phase.key === 'inhale' ? 1.15 : phase.key === 'exhale' ? 0.85 : 1

  const reset = useCallback(() => {
    setRunning(false)
    setPhaseIndex(0)
    setSecondsLeft(PHASES[0]!.seconds)
    setCycles(0)
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s > 1) return s - 1
        const nextIndex = (phaseIndex + 1) % PHASES.length
        if (nextIndex === 0) setCycles((c) => c + 1)
        setPhaseIndex(nextIndex)
        return PHASES[nextIndex]!.seconds
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running, phaseIndex])

  const stopAndSave = () => {
    const minutes = Math.max(1, Math.round((cycles * 16) / 60))
    onCompleteMinutes?.(minutes)
    reset()
  }

  return (
    <Card className="space-y-4 p-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-200">Respiración guiada</h3>
        <p className="mt-1 text-sm text-slate-400">Cuadrado 4-4-4-4. Opcional; suma minutos al hábito del día.</p>
      </div>
      <div className="flex flex-col items-center gap-3 py-2">
        <motion.div
          className="flex h-32 w-32 items-center justify-center rounded-full border-2 border-accent/40 bg-accent/10"
          animate={running && !reduced ? { scale } : { scale: 1 }}
          transition={reduced ? { duration: 0 } : { duration: phase.seconds, ease: 'easeInOut' }}
          aria-hidden
        >
          <div className="text-center">
            <p className="text-lg font-semibold text-slate-100">{phase.label}</p>
            <p className="text-2xl font-bold text-accent">{secondsLeft}</p>
          </div>
        </motion.div>
        {running ? (
          <p className="text-sm text-slate-400">Ciclos: {cycles}</p>
        ) : null}
      </div>
      <div className="flex gap-2">
        {!running ? (
          <Button className="flex-1" onClick={() => setRunning(true)}>
            Empezar
          </Button>
        ) : (
          <>
            <Button className="flex-1" variant="secondary" onClick={() => setRunning(false)}>
              Pausar
            </Button>
            <Button className="flex-1" onClick={stopAndSave}>
              Guardar
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}
