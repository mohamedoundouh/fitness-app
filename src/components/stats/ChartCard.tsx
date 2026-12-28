import type { ReactNode } from "react"
import { Card } from "../ui"

export type ChartPresence = "empty" | "single_point" | "partial_data" | "full"

export function chartPresenceFromCount(count: number, partial?: boolean): ChartPresence {
  if (count === 0) return "empty"
  if (count === 1) return "single_point"
  if (partial) return "partial_data"
  return "full"
}

const hints: Record<Exclude<ChartPresence, "empty" | "full">, string> = {
  single_point: "Solo hay un punto por ahora; sigue registrando para ver la tendencia.",
  partial_data: "Algunos días no tienen todos los macros; las líneas omiten valores vacíos.",
}

export function ChartCard({
  title,
  presence,
  emptyText,
  children,
}: {
  title: string
  presence: ChartPresence
  emptyText: string
  children: ReactNode
}) {
  return (
    <Card className="pb-6">
      <h3 className="mb-2 text-sm font-semibold text-slate-200">{title}</h3>
      {presence === "empty" ? (
        <p className="py-10 text-center text-sm text-slate-500">{emptyText}</p>
      ) : (
        <>
          {presence !== "full" ? (
            <p className="mb-3 rounded-radius-sm bg-slate-900/50 px-3 py-2 text-xs text-slate-400">
              {hints[presence as keyof typeof hints]}
            </p>
          ) : null}
          <div className="chart-safe-legend">{children}</div>
        </>
      )}
    </Card>
  )
}
