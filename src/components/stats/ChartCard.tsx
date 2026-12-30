import type { ReactNode } from 'react'
import type { ChartPresence } from '../../lib/chartPresence'
import { Card } from '../ui'

const hints: Record<Exclude<ChartPresence, 'empty' | 'full'>, string> = {
  single_point: 'Solo hay un punto por ahora; sigue registrando para ver la tendencia.',
  partial_data: 'Algunos días no tienen todos los macros; las líneas omiten valores vacíos.',
}

export function ChartCard({
  title,
  presence,
  emptyText,
  hint,
  children,
}: {
  title: string
  presence: ChartPresence
  emptyText: string
  hint?: string
  children: ReactNode
}) {
  return (
    <Card className="overflow-hidden pb-6">
      <h3 className="mb-2 text-sm font-semibold text-slate-200">{title}</h3>
      {presence === 'empty' ? (
        <p className="py-10 text-center text-sm text-slate-400">{emptyText}</p>
      ) : (
        <>
          {presence !== 'full' ? (
            <p className="mb-3 rounded-radius-sm bg-slate-900/50 px-3 py-2 text-xs text-slate-400">
              {hint ?? hints[presence]}
            </p>
          ) : null}
          <div className="chart-safe-legend w-full min-w-0">{children}</div>
        </>
      )}
    </Card>
  )
}
