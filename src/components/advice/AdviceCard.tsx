import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState, type ReactNode } from 'react'
import { weekWindowLabel, type AdviceItem } from '../../lib/advice'
import { filterSilencedAdvice, silenceAdviceForToday } from '../../lib/advicePrefs'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { Button, Card } from '../ui'

const KIND_LABEL: Record<AdviceItem['kind'], string> = {
  session: 'Sesión',
  week: 'Semana',
  recovery: 'Recuperación',
  nutrition: 'Nutrición',
  progress: 'Progresión',
}

export function AdviceList({
  items,
  onAction,
}: {
  items: AdviceItem[]
  onAction?: (item: AdviceItem) => void
}) {
  const [silenceNonce, setSilenceNonce] = useState(0)
  const visible = useMemo(() => {
    void silenceNonce
    return filterSilencedAdvice(items)
  }, [items, silenceNonce])
  const reduced = useReducedMotion()
  if (visible.length === 0) return null
  const hasWeek = visible.some((i) => i.kind === 'week')
  return (
    <div className="space-y-2">
      {hasWeek ? <p className="text-xs text-slate-500">{weekWindowLabel()}</p> : null}
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {visible.map((item) => (
            <motion.li
              key={item.id}
              layout={!reduced}
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: reduced ? 0.12 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <AdviceCard
                item={item}
                onAction={onAction}
                onSilence={() => {
                  silenceAdviceForToday(item.id)
                  setSilenceNonce((n) => n + 1)
                }}
              />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}

function CtaPulse({ children, pulse }: { children: ReactNode; pulse: boolean }) {
  const reduced = useReducedMotion()
  if (!pulse || reduced) return <>{children}</>
  return (
    <motion.div
      initial={{ scale: 1 }}
      animate={{ scale: [1, 1.02, 1] }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}

export function AdviceCard({
  item,
  onAction,
  onSilence,
}: {
  item: AdviceItem
  onAction?: (item: AdviceItem) => void
  onSilence?: () => void
}) {
  return (
    <Card className="space-y-2 border-accent/20 bg-slate-900/40 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
          {KIND_LABEL[item.kind]}
        </span>
        <button
          type="button"
          className="text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          onClick={() => onSilence?.()}
        >
          Silenciar hoy
        </button>
      </div>
      <p className="font-semibold text-slate-100">{item.title}</p>
      <p className="text-sm leading-relaxed text-slate-400">{item.body}</p>
      {item.action && onAction ? (
        <CtaPulse pulse={Boolean(item.action)}>
          <Button
            variant="secondary"
            className="w-full text-sm"
            onClick={() => onAction(item)}
          >
            {item.action.label}
          </Button>
        </CtaPulse>
      ) : null}
      <p className="text-[11px] leading-snug text-slate-500">
        {item.source}. Orientación general, no es consejo médico.
      </p>
    </Card>
  )
}

export function WhatMattersNote() {
  return (
    <Card className="space-y-2 p-3">
      <p className="text-sm font-semibold text-slate-200">Qué datos importan aquí</p>
      <ul className="list-disc space-y-1 pl-4 text-sm text-slate-400">
        <li>Series por músculo esta semana (rango útil ~10–20, no un objetivo fijo).</li>
        <li>Cuántos días tocaste cada grupo (repartir ≥2 días ayuda al volumen).</li>
        <li>Sueño (≥7 h en adultos) y proteína (~1,4–2,0 g/kg) si los anotaste.</li>
        <li>Si la carga de un ejercicio se mueve o se estanca.</li>
      </ul>
      <p className="text-[11px] text-slate-500">No es consejo médico. Fuentes: ACSM, NSCA, Schoenfeld, ISSN, Mayo Clinic.</p>
    </Card>
  )
}