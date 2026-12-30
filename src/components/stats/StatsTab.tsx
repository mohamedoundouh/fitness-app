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
import { useApp } from '../../context/useApp'
import { muscleWeekStats, statsAdvice } from '../../lib/advice'
import { navyFromCheckInMeasures } from '../../lib/bodyComposition'
import { RECOVERY_STATUS_LABEL, latestRecoveryFromCheckIns } from '../../lib/sleepRecovery'
import { chartPresenceFromCount } from '../../lib/chartPresence'
import { DataBackupSection } from '../DataBackupSection'
import { moodHint } from '../../lib/checkin'
import {
  CHART_MARGIN,
  chartXAxisProps,
  chartYAxisDecimalProps,
  chartYAxisIntegerProps,
  formatChartNumberTick,
} from '../../lib/chartAxes'
import { rechartsThemeTokens } from '../../lib/chartTheme'
import { useResolvedColorTheme } from '../../hooks/useResolvedColorTheme'
import {
  formatWaterLabel,
  kpiHintWithDate,
  kpiWeightHint,
  latestCheckInWith,
  latestHealthLogWithWeight,
  latestWeightPair,
} from '../../lib/metrics'
import { muscleGroupLabel } from '../../lib/format'
import { formatBmi, formatKg } from '../../lib/numbers'
import {
  average,
  axisTickInterval,
  bodyFatSeries,
  calorieSeries,
  formatTooltipDate,
  macroSeries,
  missingMacroLabels,
  proteinPerKgSeries,
  sessionsPerWeek,
  sleepSeries,
  stepsSeries,
  volumePerWeek,
  waistSeries,
  waterSeries,
  weightSeries,
  wellnessSeries,
  type StatsWeekRange,
} from '../../lib/stats'
import { AdviceList, WhatMattersNote } from '../advice/AdviceCard'
import { EmptyState, SectionTitle } from '../ui'
import { KpiStrip } from '../data-entry'
import { FieldHelp } from '../help/FieldHelp'
import { isExpertUi } from '../../lib/uiMode'
import { ChartCard } from './ChartCard'
import { StatsRangeChips } from './StatsRangeChips'

const chartProps = {
  margin: CHART_MARGIN,
}

export function StatsTab() {
  const { data } = useApp()
  const [range, setRange] = useState<StatsWeekRange>(12)

  const weight = useMemo(() => weightSeries(data?.healthLogs ?? [], range), [data?.healthLogs, range])
  const bodyFat = useMemo(() => bodyFatSeries(data?.healthLogs ?? [], range), [data?.healthLogs, range])
  const calories = useMemo(() => calorieSeries(data?.healthLogs ?? [], range), [data?.healthLogs, range])
  const frequency = useMemo(() => sessionsPerWeek(data?.sessions ?? [], range), [data?.sessions, range])
  const volume = useMemo(() => volumePerWeek(data?.sessions ?? [], range), [data?.sessions, range])
  const macros = useMemo(() => macroSeries(data?.healthLogs ?? [], range), [data?.healthLogs, range])
  const sleep = useMemo(() => sleepSeries(data?.checkIns ?? [], range), [data?.checkIns, range])
  const water = useMemo(() => waterSeries(data?.checkIns ?? [], range), [data?.checkIns, range])
  const steps = useMemo(() => stepsSeries(data?.checkIns ?? [], range), [data?.checkIns, range])
  const waist = useMemo(() => waistSeries(data?.checkIns ?? [], range), [data?.checkIns, range])
  const wellness = useMemo(() => wellnessSeries(data?.checkIns ?? [], range), [data?.checkIns, range])
  const canonicalWeight = useMemo(
    () => (data?.healthLogs ? latestHealthLogWithWeight(data.healthLogs)?.weightKg : undefined),
    [data],
  )
  const proteinKg = useMemo(
    () => proteinPerKgSeries(data?.healthLogs ?? [], canonicalWeight, range),
    [data?.healthLogs, canonicalWeight, range],
  )
  const muscleWeek = useMemo(
    () => muscleWeekStats(data?.sessions ?? [], data?.exercises ?? []),
    [data?.sessions, data?.exercises],
  )
  const advice = useMemo(
    () =>
      statsAdvice(
        data?.sessions ?? [],
        data?.exercises ?? [],
        data?.checkIns ?? [],
        data?.healthLogs ?? [],
        canonicalWeight,
        data?.userProfile,
        data?.routinePrefs,
      ),
    [data?.sessions, data?.exercises, data?.checkIns, data?.healthLogs, canonicalWeight, data?.userProfile, data?.routinePrefs],
  )

  const resolvedChartTheme = useResolvedColorTheme(data?.userProfile?.themePreference)
  const chartTokens = useMemo(() => rechartsThemeTokens(resolvedChartTheme), [resolvedChartTheme])
  const xAxisProps = useMemo(() => chartXAxisProps(chartTokens), [chartTokens])
  const yAxisDecimalProps = useMemo(() => chartYAxisDecimalProps(chartTokens), [chartTokens])
  const yAxisIntegerProps = useMemo(() => chartYAxisIntegerProps(chartTokens), [chartTokens])
  const tooltipStyle = chartTokens.tooltipContentStyle
  const tooltipLabelStyle = { color: chartTokens.tooltipLabelColor }
  const gridStroke = chartTokens.gridStroke
  const axisTick = chartTokens.axisFill

  if (!data) return null

  const gymSessions = [...data.sessions]
    .filter((s) => s.exercises.length > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
  const hasGym = gymSessions.length > 0
  const expertUi = isExpertUi(data.userProfile)
  const weightPair = latestWeightPair(data.healthLogs)
  const lastWeightEntry = weightPair?.current
  const delta =
    weightPair?.current.weightKg != null && weightPair.previous?.weightKg != null
      ? weightPair.current.weightKg! - weightPair.previous.weightKg!
      : undefined
  const sessionsInRange = frequency.reduce((n, f) => n + f.count, 0)
  const volumeInRange = volume.reduce((n, v) => n + v.volume, 0)
  const bmi = formatBmi(lastWeightEntry?.weightKg, data.profile.heightCm)
  const weightOutsideRange =
    lastWeightEntry?.date != null && weight.length > 0 && !weight.some((w) => w.iso === lastWeightEntry.date)
  const weightKpiRangeNote = weightOutsideRange ? `fuera de ${range} sem` : undefined
  const freqEmpty = !hasGym || frequency.every((f) => f.count === 0)
  const volEmpty = !hasGym || volume.every((v) => v.volume === 0)
  const missingMacros = missingMacroLabels(macros)
  const macroPartial = macros.length > 0 && missingMacros.length > 0
  const tickInterval = axisTickInterval(range)
  const avgSleep = average(sleep.map((s) => s.sleep ?? 0).filter((n) => n > 0))
  const lastMood = latestCheckInWith(data.checkIns ?? [], 'mood')
  const lastWater = latestCheckInWith(data.checkIns ?? [], 'waterMl')
  const lastProt = proteinKg.at(-1)
  const lastSleepPoint = sleep.at(-1)
  const lastMeasures = latestCheckInWith(data.checkIns ?? [], 'measures')
  const navy =
    lastMeasures?.measures != null
      ? navyFromCheckInMeasures(lastMeasures.measures, data.profile)
      : { reason: 'missing' as const }
  const recoverySnap = latestRecoveryFromCheckIns(data.checkIns ?? [])
  const wellnessPartial =
    wellness.length > 0 &&
    wellness.some((w) => [w.mood, w.energy, w.stress].some((x) => x == null) && [w.mood, w.energy, w.stress].some((x) => x != null))
  const hasAnything =
    hasGym ||
    weight.length > 0 ||
    bodyFat.length > 0 ||
    calories.length > 0 ||
    macros.length > 0 ||
    sleep.length > 0 ||
    water.length > 0 ||
    steps.length > 0 ||
    waist.length > 0 ||
    wellness.length > 0 ||
    proteinKg.length > 0

  const checkInKpis = [
    avgSleep != null
      ? {
          label: 'Sueño',
          value: `${avgSleep.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h`,
          hint: kpiHintWithDate('media', lastSleepPoint?.iso),
        }
      : null,
    lastMood?.mood != null
      ? {
          label: 'Ánimo',
          value: moodHint(lastMood.mood) ?? String(lastMood.mood),
          hint: kpiHintWithDate('último', lastMood.date),
        }
      : null,
    lastWater?.waterMl != null
      ? {
          label: 'Agua',
          value: formatWaterLabel(lastWater.waterMl),
          hint: kpiHintWithDate('último', lastWater.date),
        }
      : null,
    lastProt
      ? {
          label: 'Proteína',
          value: `${formatChartNumberTick(lastProt.gKg)} g/kg`,
          hint: kpiHintWithDate('último', lastProt.iso),
        }
      : null,
    expertUi && navy.percent != null
      ? {
          label: 'Grasa Navy',
          value: `${navy.percent}%`,
          hint: kpiHintWithDate('medidas', lastMeasures?.date),
        }
      : null,
    recoverySnap.status !== 'unknown'
      ? {
          label: 'Recuperación',
          value: RECOVERY_STATUS_LABEL[recoverySnap.status],
          hint: recoverySnap.score != null ? `${recoverySnap.score}/100` : 'check-in',
        }
      : null,
  ].filter((x): x is { label: string; value: string; hint: string } => x != null)

  return (
    <div className="space-y-4 pb-6">
      <div>
        <SectionTitle>¿Cómo vas?</SectionTitle>
        <p className="mt-1 text-sm text-slate-400">Resumen de lo que sí has anotado. No inventamos gráficos vacíos.</p>
        <div className="mt-3">
          <StatsRangeChips value={range} onChange={setRange} />
        </div>
      </div>

      <WhatMattersNote />

      <KpiStrip
        items={[
          ...(lastWeightEntry?.weightKg != null
            ? [
                {
                  label: 'Peso',
                  value: formatKg(lastWeightEntry.weightKg),
                  hint: kpiWeightHint({
                    date: lastWeightEntry.date,
                    deltaKg: delta,
                    bmi: delta == null ? (bmi ?? undefined) : undefined,
                    fallbackWhenToday: 'en Salud',
                    outsideRangeNote: weightKpiRangeNote,
                  }),
                },
              ]
            : []),
          ...(hasGym
            ? [
                {
                  label: 'Entrenos',
                  value: String(sessionsInRange),
                  hint: `en ${range} sem`,
                },
              ]
            : []),
          ...(volumeInRange > 0
            ? [
                {
                  label: 'Volumen',
                  value: Math.round(volumeInRange).toLocaleString('es-ES'),
                  hint: 'reps × kg',
                },
              ]
            : []),
        ]}
      />

      {checkInKpis.length > 0 ? <KpiStrip items={checkInKpis} /> : null}
      {expertUi && navy.percent != null ? (
        <p className="flex items-center justify-center gap-1 text-xs text-slate-500">
          Grasa Navy estimada
          <FieldHelp term="navyBf" label="Ayuda sobre grasa Navy" />
        </p>
      ) : null}

      {muscleWeek.length > 0 ? (
        <div className="rounded-radius-lg border border-slate-700/50 bg-surface-elevated/95 p-4">
          <h3 className="mb-3 text-sm font-semibold text-slate-200">Series esta semana por músculo</h3>
          <ul className="space-y-2">
            {muscleWeek.map((row) => (
              <li key={row.group} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-slate-300">{muscleGroupLabel(row.group)}</span>
                <span className="tabular-nums text-slate-100">
                  {row.sets} series · {row.days} día{row.days === 1 ? '' : 's'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <AdviceList items={advice} />

      {!hasAnything ? (
        <EmptyState
          title="Todavía no hay nada que mostrar"
          description="En Gimnasio anota reps y kg. En Salud, el peso del día. Aquí solo aparecen esas curvas."
        />
      ) : null}

      {weight.length > 0 ? (
        <ChartCard
          title="Peso"
          presence={chartPresenceFromCount(weight.length)}
          emptyText="Registra tu peso en Salud para ver la curva."
        >
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={weight} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis domain={['auto', 'auto']} {...yAxisDecimalProps} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                formatter={(value) => [`${formatChartNumberTick(Number(value))} kg`, 'Peso']}
                labelFormatter={(_, payload) => {
                  const iso = payload?.[0]?.payload?.iso as string | undefined
                  return iso ? formatTooltipDate(iso) : ''
                }}
              />
              <Line type="monotone" dataKey="weight" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} name="Peso" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {!freqEmpty ? (
        <ChartCard
          title="Días de gimnasio por semana"
          presence={chartPresenceFromCount(frequency.filter((f) => f.count > 0).length)}
          emptyText="Cuando registres entrenos, verás cuántos días entrenaste cada semana."
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={frequency} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="week" tick={{ fill: axisTick, fontSize: 10 }} interval={tickInterval} />
              <YAxis allowDecimals={false} tick={{ fill: axisTick, fontSize: 11 }} width={28} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [String(value), 'Días']}
                labelFormatter={(label) => `Semana del ${label}`}
              />
              <Bar dataKey="count" fill="#22c55e" name="Días" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {!volEmpty ? (
        <ChartCard
          title="Volumen semanal"
          presence={chartPresenceFromCount(volume.filter((v) => v.volume > 0).length)}
          emptyText="Añade series con peso en Gimnasio para calcular el volumen total."
        >
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={volume} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="week" tick={{ fill: axisTick, fontSize: 10 }} interval={tickInterval} />
              <YAxis tick={{ fill: axisTick, fontSize: 11 }} width={42} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [`${value} kg`, 'Volumen']}
                labelFormatter={(label) => `Semana del ${label}`}
              />
              <Bar dataKey="volume" fill="#38bdf8" name="Volumen" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {bodyFat.length > 0 ? (
        <ChartCard title="Grasa corporal" presence={chartPresenceFromCount(bodyFat.length)} emptyText="">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={bodyFat} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: axisTick, fontSize: 11 }} width={36} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [`${value} %`, 'Grasa']}
                labelFormatter={(_, payload) => {
                  const iso = payload?.[0]?.payload?.iso as string | undefined
                  return iso ? formatTooltipDate(iso) : ''
                }}
              />
              <Line type="monotone" dataKey="bodyFat" stroke="#a78bfa" strokeWidth={2} dot={{ r: 3 }} name="Grasa" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {calories.length > 0 ? (
        <ChartCard title="Calorías" presence={chartPresenceFromCount(calories.length)} emptyText="">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={calories} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis tick={{ fill: axisTick, fontSize: 11 }} width={42} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [`${value} kcal`, 'Calorías']}
                labelFormatter={(_, payload) => {
                  const iso = payload?.[0]?.payload?.iso as string | undefined
                  return iso ? formatTooltipDate(iso) : ''
                }}
              />
              <Line type="monotone" dataKey="calories" stroke="#fb923c" strokeWidth={2} dot={{ r: 3 }} name="Calorías" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {macros.length > 0 ? (
        <ChartCard
          title="Macros"
          presence={chartPresenceFromCount(macros.length, macroPartial)}
          emptyText=""
          hint={
            macroPartial
              ? `Faltan datos de ${missingMacros.join(', ')}. Las líneas omiten valores vacíos.`
              : undefined
          }
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={macros} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis tick={{ fill: axisTick, fontSize: 11 }} width={36} />
              <Tooltip
                contentStyle={tooltipStyle}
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
      ) : null}

      {sleep.length > 0 ? (
        <ChartCard
          title="Sueño"
          presence={chartPresenceFromCount(sleep.length)}
          emptyText=""
        >
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={sleep} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: axisTick, fontSize: 11 }} width={36} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [`${value} h`, 'Sueño']}
                labelFormatter={(_, payload) => {
                  const iso = payload?.[0]?.payload?.iso as string | undefined
                  return iso ? formatTooltipDate(iso) : ''
                }}
              />
              <Line type="monotone" dataKey="sleep" stroke="#818cf8" strokeWidth={2} dot={{ r: 3 }} name="Horas" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {wellness.length > 0 ? (
        <ChartCard
          title="Ánimo, energía y estrés"
          presence={chartPresenceFromCount(wellness.length, wellnessPartial)}
          emptyText=""
          hint={
            wellnessPartial
              ? 'Algunos días no tienen las tres escalas; las líneas omiten huecos.'
              : undefined
          }
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={wellness} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis domain={[1, 5]} tick={{ fill: axisTick, fontSize: 11 }} width={28} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelFormatter={(_, payload) => {
                  const iso = payload?.[0]?.payload?.iso as string | undefined
                  return iso ? formatTooltipDate(iso) : ''
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
              <Line type="monotone" dataKey="mood" stroke="#22c55e" name="Ánimo" dot={false} connectNulls />
              <Line type="monotone" dataKey="energy" stroke="#fbbf24" name="Energía" dot={false} connectNulls />
              <Line type="monotone" dataKey="stress" stroke="#f472b6" name="Estrés" dot={false} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {water.length > 0 ? (
        <ChartCard title="Agua" presence={chartPresenceFromCount(water.length)} emptyText="">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={water} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis {...yAxisIntegerProps} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(_, __, item) => {
                  const payload = item?.payload as { glasses?: number; iso?: string } | undefined
                  const glasses = payload?.glasses
                  return glasses != null ? [`${glasses} vasos`, 'Agua'] : ['', 'Agua']
                }}
              />
              <Bar dataKey="glasses" fill="#38bdf8" name="Vasos" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {steps.length > 0 ? (
        <ChartCard title="Pasos" presence={chartPresenceFromCount(steps.length)} emptyText="">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={steps} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis tick={{ fill: axisTick, fontSize: 11 }} width={48} />
              <Tooltip contentStyle={tooltipStyle} formatter={(value) => [value, 'Pasos']} />
              <Line type="monotone" dataKey="steps" stroke="#34d399" strokeWidth={2} dot={{ r: 3 }} name="Pasos" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {waist.length > 0 ? (
        <ChartCard title="Cintura" presence={chartPresenceFromCount(waist.length)} emptyText="">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={waist} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis domain={['auto', 'auto']} tick={{ fill: axisTick, fontSize: 11 }} width={36} />
              <Tooltip contentStyle={tooltipStyle} formatter={(value) => [`${value} cm`, 'Cintura']} />
              <Line type="monotone" dataKey="waist" stroke="#a78bfa" strokeWidth={2} dot={{ r: 3 }} name="Cintura" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      {proteinKg.length > 0 ? (
        <ChartCard title="Proteína (g/kg)" presence={chartPresenceFromCount(proteinKg.length)} emptyText="">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={proteinKg} {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} />
              <XAxis dataKey="date" {...xAxisProps} />
              <YAxis domain={['auto', 'auto']} {...yAxisDecimalProps} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [`${formatChartNumberTick(Number(value))} g/kg`, 'Proteína']}
              />
              <Line type="monotone" dataKey="gKg" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} name="g/kg" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      ) : null}

      <DataBackupSection />
    </div>
  )
}
