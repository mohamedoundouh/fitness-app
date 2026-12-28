import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useApp } from '../../context/AppContext'
import {
  macroSeries,
  pendingMacrosInRange,
  sessionsPerWeek,
  type StatsRange,
  volumePerWeek,
  weightSeries,
} from '../../lib/stats'
import { EmptyState, SectionTitle } from '../ui'
import { ChartCard, chartMargin } from './ChartCard'
import { StatsRangeChips } from './StatsRangeChips'

export function StatsTab() {
  const { data } = useApp()
  const [range, setRange] = useState<StatsRange>('12w')

  const weight = useMemo(() => weightSeries(data?.healthLogs ?? [], range), [data?.healthLogs, range])
  const frequency = useMemo(() => sessionsPerWeek(data?.sessions ?? [], range), [data?.sessions, range])
  const volume = useMemo(() => volumePerWeek(data?.sessions ?? [], range), [data?.sessions, range])
  const macros = useMemo(() => macroSeries(data?.healthLogs ?? [], range), [data?.healthLogs, range])
  const pendingMacros = useMemo(
    () => pendingMacrosInRange(data?.healthLogs ?? [], range),
    [data?.healthLogs, range],
  )

  if (!data) return null

  const hasGym = data.sessions.length > 0
  const hasHealth = data.healthLogs.some((l) => l.weightKg != null)

  const freqEmpty = !hasGym || frequency.every((f) => f.count === 0)
  const volEmpty = !hasGym || volume.every((v) => v.volume === 0)

  const macroPartial =
    macros.length > 0 && pendingMacros.length > 0
      ? `Faltan datos de: ${pendingMacros.join(', ')}.`
      : undefined

  return (
    <div className="space-y-4 pb-2">
      <SectionTitle>Progreso</SectionTitle>
      <StatsRangeChips value={range} onChange={setRange} />

      <ChartCard
        title="Peso en el tiempo"
        state={weight.length === 0 ? 'empty' : weight.length === 1 ? 'single_point' : 'ready'}
        emptyText="Registra tu peso en Salud para ver la curva."
      >
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={weight} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" kg" />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 12 }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Line type="monotone" dataKey="weight" stroke="var(--color-macro-protein)" strokeWidth={2} dot={{ r: 3 }} name="Peso" />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Frecuencia en gimnasio (por semana)"
        state={freqEmpty ? 'empty' : 'ready'}
        emptyText="Cuando registres entrenos, verás cuántos días entrenaste cada semana."
      >
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={frequency} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 12 }} />
            <Bar dataKey="count" fill="var(--color-accent)" name="Días" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Volumen semanal (reps × kg)"
        state={volEmpty ? 'empty' : 'ready'}
        emptyText="Añade series con peso en Gimnasio para calcular el volumen total."
      >
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={volume} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 12 }} />
            <Bar dataKey="volume" fill="var(--color-chart-volume)" name="Volumen" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Macros (cuando existan datos)"
        state={
          macros.length === 0 ? 'empty' : macroPartial ? 'partial_data' : macros.length === 1 ? 'single_point' : 'ready'
        }
        emptyText="Opcional: anota proteína, carbos y grasas en Salud."
        partialNote={macroPartial}
      >
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={macros} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" g" />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} verticalAlign="bottom" />
            <Line type="monotone" dataKey="protein" stroke="var(--color-macro-protein)" name="Proteína" dot={false} />
            <Line type="monotone" dataKey="carbs" stroke="var(--color-macro-carbs)" name="Carbos" dot={false} />
            <Line type="monotone" dataKey="fat" stroke="var(--color-macro-fat)" name="Grasas" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {!hasGym && !hasHealth ? (
        <EmptyState
          title="Todavía no hay datos"
          description="Empieza en Gimnasio o Salud. Tus estadísticas aparecerán aquí automáticamente."
        />
      ) : null}
    </div>
  )
}