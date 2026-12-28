import type { ReactNode } from 'react'
import { Card } from '../ui'

export type ChartCardState = 'empty' | 'single_point' | 'partial_data' | 'ready'

export function ChartCard({
  title,
  state,
  emptyText,
  singlePointText = 'Solo hay un dato en este rango. Añade más registros para ver la tendencia.',
  partialNote,
  children,
}: {
  title: string
  state: ChartCardState
  emptyText: string
  singlePointText?: string
  partialNote?: string
  children: ReactNode
}) {
  return (
    <Card>
      <h3 className="mb-3 text-sm font-semibold text-slate-200">{title}</h3>
      {state === 'empty' ? (
        <p className="py-8 text-center text-sm text-slate-500">{emptyText}</p>
      ) : (
        <>
          {state === 'single_point' ? (
            <p className="mb-3 text-center text-xs text-slate-400">{singlePointText}</p>
          ) : null}
          {state === 'partial_data' && partialNote ? (
            <p className="mb-3 text-sm text-amber-200/90">{partialNote}</p>
          ) : null}
          {children}
        </>
      )}
    </Card>
  )
}

export const chartMargin = { top: 8, right: 8, left: -16, bottom: 36 }