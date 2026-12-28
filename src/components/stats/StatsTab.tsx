import { useMemo } from 'react'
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
import { macroSeries, sessionsPerWeek, volumePerWeek, weightSeries } from '../../lib/stats'
import { Card, EmptyState, SectionTitle } from '../ui'

const chartProps = {
  margin: { top: 8, right: 8, left: -16, bottom: 0 },
}

export function StatsTab() {
  const { data } = useApp()

  const weight = useMemo(() => weightSeries(data?.healthLogs ?? []), [data?.healthLogs])
  const frequency = useMemo(() => sessionsPerWeek(data?.sessions ?? []), [data?.sessions])
  const volume = useMemo(() => volumePerWeek(data?.sessions ?? []), [data?.sessions])
  const macros = useMemo(() => macroSeries(data?.healthLogs ?? []), [data?.healthLogs])

  if (!data) return null

  const hasGym = data.sessions.length > 0
  const hasHealth = data.healthLogs.some((l) => l.weightKg != null)

  return (
    <div className="space-y-4">
      <SectionTitle>Progreso</SectionTitle>

      <ChartCard title="Peso en el tiempo" empty={weight.length === 0} emptyText="Registra tu peso en Salud para ver la curva.">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={weight} {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis domain={['auto', 'auto']} tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" kg" />
            <Tooltip
              contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 12 }}
              labelStyle={{ color: '#e2e8f0' }}
            />
            <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} name="Peso" />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Frecuencia en gimnasio (por semana)"
        empty={!hasGym || frequency.every((f) => f.count === 0)}
        emptyText="Cuando registres entrenos, verás cuántos días entrenaste cada semana."
      >
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={frequency} {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 12 }} />
            <Bar dataKey="count" fill="#22c55e" name="Días" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Volumen semanal (reps × kg)"
        empty={!hasGym || volume.every((v) => v.volume === 0)}
        emptyText="Añade series con peso en Gimnasio para calcular el volumen total."
      >
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={volume} {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 12 }} />
            <Bar dataKey="volume" fill="#38bdf8" name="Volumen" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard
        title="Macros (cuando existan datos)"
        empty={macros.length === 0}
        emptyText="Opcional: anota proteína, carbos y grasas en Salud."
      >
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={macros} {...chartProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} unit=" g" />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #475569', borderRadius: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="protein" stroke="#22c55e" name="Proteína" dot={false} />
            <Line type="monotone" dataKey="carbs" stroke="#fbbf24" name="Carbos" dot={false} />
            <Line type="monotone" dataKey="fat" stroke="#f472b6" name="Grasas" dot={false} />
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

function ChartCard({
  title,
  children,
  empty,
  emptyText,
}: {
  title: string
  children: React.ReactNode
  empty: boolean
  emptyText: string
}) {
  return (
    <Card>
      <h3 className="mb-3 text-sm font-semibold text-slate-200">{title}</h3>
      {empty ? <p className="py-8 text-center text-sm text-slate-500">{emptyText}</p> : children}
    </Card>
  )
}