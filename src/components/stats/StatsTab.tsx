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
  chartTooltipStyle,
  formatTooltipDate,
  macroSeries,
  sessionsPerWeek,
  STATS_RANGE_LABELS,
  volumePerWeek,
  weightSeries,
  type StatsWeekRange,
} from '../../lib/stats'
import { EmptyState, FilterChip, SectionTitle } from '../ui'
import { ChartCard, chartPresenceFromCount } from './ChartCard'

const chartProps = {
  margin: { top: 8, right: 8, left: -12, bottom: 4 },
}

const ranges: StatsWeekRange[] = [4, 12, 52]

export function StatsTab() {
  const { data } = useApp()
  const [range, setRange] = useState<StatsWeekRange>(12)

  const weight = useMemo(() => weightSeries(data?.healthLogs ?? [], range), [data?.healthLogs, range])
  const frequency = useMemo(() => sessionsPerWeek(data?.sessions ?? [], range), [data?.sessions, range])
  const volume = useMemo(() => volumePerWeek(data?.sessions ?? [], range), [data?.sessions, range])
  const macros = useMemo(() => macroSeries(data?.healthLogs ?? [], range), [data?.healthLogs, range])

  if (!data) return null

  const hasGym = data.sessions.length > 0
  const hasHealth = data.healthLogs.some((l) => l.weightKg != null)
  const freqEmpty = !hasGym || frequency.every((f) => f.count === 0)
  const volEmpty = !hasGym || volume.every((v) => v.volume === 0)
  const macroPartial = macros.some(
    (m) =>
      [m.protein, m.carbs, m.fat].filter((x) => x != null && x > 0).length > 0 &&
      [m.protein, m.carbs, m.fat].some((x) => x == null),
  )

  return (
    <div className="space-y-4 pb-6">
      <h2 className="sr-only">Rango temporal</h2>
      <div>
        <SectionTitle>Progreso</SectionTitle>
        <div className="mt-3 flex flex-wrap gap-2">
          {ranges.map((w) => (
            <FilterChip key={w} active={range === w} onClick={() => setRange(w)}>
              {STATS_RANGE_LABELS[w]}
            </FilterChip>
          ))}
        </div>
      </div>

      <ChartCard
        title="Peso en el tiempo"
        presence={chartPresenceFromCount(weight.length)}
        emptyText="Registra tu peso en Salud para ver la curva."
      >
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={weight} {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" kg" />
            <Tooltip
              contentStyle={chartTooltipStyle}
              labelStyle={{ color: '#e2e8f0' }}
              formatter={(value) => [`${value} kg`, 'Peso']}
              labelFormatter={(_, payload) => {
                const iso = payload?.[0]?.payload?.iso as string | undefined
                return iso ? formatTooltipDate(iso) : ''
              }}
            />
            <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} name="Peso" />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Frecuencia en gimnasio (por semana)"
        presence={chartPresenceFromCount(freqEmpty ? 0 : frequency.filter((f) => f.count > 0).length)}
        emptyText="Cuando registres entrenos, verás cuántos días entrenaste cada semana."
      >
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={frequency} {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 10 }} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip
              contentStyle={chartTooltipStyle}
              formatter={(value) => [value, 'Días']}
              labelFormatter={(label) => `Semana del ${label}`}
            />
            <Bar dataKey="count" fill="#22c55e" name="Días" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Volumen semanal (reps × kg)"
        presence={chartPresenceFromCount(volEmpty ? 0 : volume.filter((v) => v.volume > 0).length)}
        emptyText="Añade series con peso en Gimnasio para calcular el volumen total."
      >
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={volume} {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 10 }} interval="preserveStartEnd" />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip contentStyle={chartTooltipStyle} formatter={(value) => [value, 'Volumen']} />
            <Bar dataKey="volume" fill="#38bdf8" name="Volumen" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Macros (cuando existan datos)"
        presence={chartPresenceFromCount(macros.length, macroPartial)}
        emptyText="Opcional: anota proteína, carbos y grasas en Salud."
      >
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={macros} {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" g" />
            <Tooltip
              contentStyle={chartTooltipStyle}
              labelFormatter={(_, payload) => {
                const iso = payload?.[0]?.payload?.iso as string | undefined
                return iso ? formatTooltipDate(iso) : ''
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Line type="monotone" dataKey="protein" stroke="#22c55e" name="Proteína" dot={false} connectNulls />
            <Line type="monotone" dataKey="carbs" stroke="#fbbf24" name="Carbos" dot={false} connectNulls />
            <Line type="monotone" dataKey="fat" stroke="#f472b6" name="Grasas" dot={false} connectNulls />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      {!hasGym && !hasHealth && (
        <EmptyState
          title="Todavía no hay datos"
          description="Empieza en Gimnasio o Salud. Tus estadísticas aparecerán aquí automáticamente."
        />
      )}
    </div>
  )
}