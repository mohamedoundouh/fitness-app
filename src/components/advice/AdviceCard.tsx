import type { AdviceItem } from '../../lib/advice'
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
  if (items.length === 0) return null
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item.id}>
          <AdviceCard item={item} onAction={onAction} />
        </li>
      ))}
    </ul>
  )
}

export function AdviceCard({
  item,
  onAction,
}: {
  item: AdviceItem
  onAction?: (item: AdviceItem) => void
}) {
  return (
    <Card className="space-y-2 border-accent/20 bg-slate-900/40 p-3">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
          {KIND_LABEL[item.kind]}
        </span>
      </div>
      <p className="font-semibold text-slate-100">{item.title}</p>
      <p className="text-sm leading-relaxed text-slate-400">{item.body}</p>
      {item.action && onAction ? (
        <Button
          variant="secondary"
          className="w-full text-sm"
          onClick={() => onAction(item)}
        >
          {item.action.label}
        </Button>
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
