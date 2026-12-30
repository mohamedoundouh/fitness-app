import { endOfWeek, format, isWithinInterval, parseISO, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import { muscleGroupLabel } from './format'
import type { DailyCheckIn, Exercise, GymSession, HealthLog } from './types'

/**
 * Umbrales de orientación (no son objetivos mágicos ni consejo médico).
 *
 * Volumen semanal por músculo
 * - Schoenfeld, Ogborn & Krieger, 2017, J Sports Sci: relación dosis-respuesta
 *   (<5 / 5–9 / 10+ series·semana⁻¹); 10+ asocia más hipertrofia que volúmenes bajos.
 * - Schoenfeld & Grgic, 2018, Strength Cond J: 10+ series/semana como punto de partida;
 *   se individualiza. Rangos más altos (~15–20) aparecen en la práctica y en
 *   Science and Development of Muscle Hypertrophy / IUSCA 2021.
 *
 * Frecuencia
 * - ACSM 2011 (Garber et al., Med Sci Sports Exerc): cada grupo mayor 2–3 d/semana;
 *   48–72 h entre sesiones del mismo grupo.
 * - Schoenfeld, Grgic & Krieger, 2019, J Sports Sci: con volumen igualado la frecuencia
 *   no cambia mucho la hipertrofia; 2+ días sirve sobre todo para repartir series.
 *
 * Variación vs redundancia
 * - Kassiano et al., 2022, J Strength Cond Res (Schoenfeld coautor): variar ángulos/patrones
 *   puede mejorar hipertrofia regional; un estímulo redundante (ejercicios casi iguales)
 *   o rotar en exceso puede no sumar.
 * - IUSCA 2021: combinar ≥2 ejercicios distintos (p. ej. multiarticular + otro ángulo)
 *   cubre mejor el grupo que tres variantes del mismo press.
 *
 * Proteína
 * - ISSN 2017: 1,4–2,0 g/kg/día en personas que entrenan.
 * - ISSN 2026 (diets for body weight reduction): 1,6–2,2 g/kg + fuerza puede optimizar
 *   anabolismo; no es prescripción individual.
 *
 * Sueño
 * - Mayo Clinic: adultos ≥7 h/noche (a menudo 7–9).
 * - NSCA (hypertrophy trainer tips): 7–9 h con entrenamiento intenso.
 *
 * Progresión
 * - ACSM / NSCA: sobrecarga progresiva. Si completas las series previstas, sube un poco
 *   la carga o una repetición. No hay un kilo mágico.
 */
export const THRESHOLDS = {
  weeklySetsStart: 10,
  weeklySetsHigh: 20,
  weeklySetsVeryHigh: 25,
  frequencyUseful: 2,
  sleepMinHours: 7,
  proteinGPerKgIssn: 1.4,
  proteinGPerKgHypertrophy: 1.6,
  sameMuscleExercisesRedundant: 3,
  distinctExercisesUseful: 2,
} as const

export type MovementPattern = 'push' | 'pull' | 'legs' | 'core' | 'other'

export const PATTERN_BY_GROUP: Record<string, MovementPattern> = {
  pecho: 'push',
  tríceps: 'push',
  hombros: 'push',
  espalda: 'pull',
  bíceps: 'pull',
  piernas: 'legs',
  glúteos: 'legs',
  core: 'core',
  otros: 'other',
}

export const PATTERN_LABEL: Record<MovementPattern, string> = {
  push: 'empuje',
  pull: 'jalón',
  legs: 'pierna',
  core: 'core',
  other: 'otros',
}

export const PATTERN_PRIMARY_GROUP: Record<MovementPattern, string> = {
  push: 'pecho',
  pull: 'espalda',
  legs: 'piernas',
  core: 'core',
  other: 'otros',
}

export type AdviceKind = 'session' | 'week' | 'recovery' | 'nutrition' | 'progress'

export interface AdviceAction {
  type: 'add-exercise'
  group: string
  label: string
}

export interface AdviceItem {
  id: string
  kind: AdviceKind
  title: string
  body: string
  source: string
  priority: number
  action?: AdviceAction
}

export interface MuscleWeekStat {
  group: string
  sets: number
  days: number
  uniqueExercises: number
}

function patternOf(group: string): MovementPattern {
  return PATTERN_BY_GROUP[group] ?? 'other'
}

function thisWeekWindow(now = new Date()) {
  return {
    start: startOfWeek(now, { weekStartsOn: 1 }),
    end: endOfWeek(now, { weekStartsOn: 1 }),
  }
}

/** Etiqueta lun–dom de la semana actual (es-ES). */
export function weekWindowLabel(now = new Date()): string {
  const { start, end } = thisWeekWindow(now)
  const a = format(start, 'EEE', { locale: es })
  const b = format(end, 'EEE', { locale: es })
  return `Esta semana: ${a}–${b}`
}

export function sessionsInCurrentWeek(sessions: GymSession[], now = new Date()): GymSession[] {
  const { start, end } = thisWeekWindow(now)
  return sessions.filter((s) => {
    try {
      return isWithinInterval(parseISO(s.date), { start, end })
    } catch {
      return false
    }
  })
}

export function muscleWeekStats(
  sessions: GymSession[],
  exercises: Exercise[],
  now = new Date(),
): MuscleWeekStat[] {
  const week = sessionsInCurrentWeek(sessions, now)
  const byId = new Map(exercises.map((e) => [e.id, e]))
  const map = new Map<string, { sets: number; days: Set<string>; exercises: Set<string> }>()

  for (const session of week) {
    for (const se of session.exercises) {
      const group = byId.get(se.exerciseId)?.muscleGroup ?? 'otros'
      const row = map.get(group) ?? { sets: 0, days: new Set(), exercises: new Set() }
      const sets = se.sets.filter((s) => s.reps > 0).length
      if (sets === 0) continue
      row.sets += sets
      row.days.add(session.date)
      row.exercises.add(se.exerciseId)
      map.set(group, row)
    }
  }

  return [...map.entries()]
    .map(([group, row]) => ({
      group,
      sets: row.sets,
      days: row.days.size,
      uniqueExercises: row.exercises.size,
    }))
    .sort((a, b) => b.sets - a.sets)
}

function exerciseStem(name: string): string {
  const n = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  if (/\bpress\b/.test(n) || n.includes('banca') || n.includes('militar')) return 'press'
  if (n.includes('remo') || n.includes('dominada') || n.includes('jalon') || n.includes('pull')) return 'pull'
  if (n.includes('curl')) return 'curl'
  if (n.includes('sentadilla') || n.includes('squat') || n.includes('prensa')) return 'squat'
  if (n.includes('peso muerto') || n.includes('deadlift')) return 'hinge'
  if (n.includes('hip thrust') || n.includes('puente')) return 'bridge'
  if (n.includes('frances') || n.includes('extension') || n.includes('fondos') || n.includes('kick')) return 'isolation'
  if (n.includes('apertura') || n.includes('crucero') || n.includes('fly')) return 'fly'
  if (n.includes('plancha') || n.includes('crunch') || n.includes('abdominal')) return 'core'
  return n.split(/\s+/)[0] ?? n
}

function groupInSession(session: GymSession, exercises: Exercise[]) {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  const map = new Map<string, { ids: string[]; names: string[]; stems: string[] }>()
  for (const se of session.exercises) {
    const ex = byId.get(se.exerciseId)
    const group = ex?.muscleGroup ?? 'otros'
    const row = map.get(group) ?? { ids: [], names: [], stems: [] }
    row.ids.push(se.exerciseId)
    if (ex) {
      row.names.push(ex.name)
      row.stems.push(exerciseStem(ex.name))
    }
    map.set(group, row)
  }
  return map
}

function takeTop(items: AdviceItem[], limit: number): AdviceItem[] {
  return [...items].sort((a, b) => b.priority - a.priority).slice(0, limit)
}

export function sessionAdvice(
  session: GymSession,
  exercises: Exercise[],
  checkIn?: DailyCheckIn,
): AdviceItem[] {
  const items: AdviceItem[] = []
  const grouped = groupInSession(session, exercises)
  const byId = new Map(exercises.map((e) => [e.id, e]))

  for (const [group, row] of grouped) {
    const unique = new Set(row.ids)
    if (unique.size >= THRESHOLDS.sameMuscleExercisesRedundant) {
      const stemCounts = row.stems.reduce<Record<string, number>>((acc, s) => {
        acc[s] = (acc[s] ?? 0) + 1
        return acc
      }, {})
      const redundant = Object.values(stemCounts).some((n) => n >= 2)
      const label = muscleGroupLabel(group)
      items.push({
        id: `session-redundant-${group}`,
        kind: 'session',
        title: redundant
          ? `${unique.size} ejercicios de ${label}, varios muy parecidos`
          : `${unique.size} ejercicios de ${label} en esta sesión`,
        body: redundant
          ? `El volumen suma, pero tres movimientos del mismo patrón (p. ej. tres presses) suelen ser redundantes. Dos ejercicios distintos cubren mejor el grupo; el resto de series puedes repartirlas en la semana (~${THRESHOLDS.weeklySetsStart}–${THRESHOLDS.weeklySetsHigh} series/semana, no es un objetivo fijo).`
          : `Tres ejercicios distintos de ${label} pueden aportar ángulos diferentes. Si el tercero es casi igual que los otros, cámbialo o deja esas series para otro día.`,
        source: 'Kassiano et al. 2022; IUSCA 2021; Schoenfeld 2017–18',
        priority: redundant ? 90 : 70,
      })
    } else if (unique.size === 1 && row.ids.length >= 2) {
      const name = byId.get(row.ids[0]!)?.name ?? muscleGroupLabel(group)
      items.push({
        id: `session-repeat-${group}`,
        kind: 'session',
        title: `Repites ${name}`,
        body: `Un ejercicio bien cargado vale. Para cubrir mejor el grupo, un segundo movimiento de otro ángulo suele aportar más que repetir el mismo tres veces.`,
        source: 'IUSCA 2021; Kassiano et al. 2022',
        priority: 55,
        action: {
          type: 'add-exercise',
          group,
          label: `Añadir otro de ${muscleGroupLabel(group)}`,
        },
      })
    }
  }

  const patterns = new Set(
    [...grouped.keys()].map(patternOf).filter((p) => p !== 'other' && p !== 'core'),
  )
  if (session.exercises.length >= 2 && patterns.size === 1) {
    const have = [...patterns][0]!
    const missing: MovementPattern = have === 'legs' ? 'push' : have === 'push' ? 'pull' : 'legs'
    const suggestGroup = PATTERN_PRIMARY_GROUP[missing]
    items.push({
      id: `session-pattern-${missing}`,
      kind: 'session',
      title: `Hoy solo hay ${PATTERN_LABEL[have]}`,
      body: `Si esta sesión es full-body, un ejercicio de ${PATTERN_LABEL[missing]} equilibra el día. Si es un split a propósito, ignora esto.`,
      source: 'ACSM 2011: grupos mayores a lo largo de la semana',
      priority: 40,
      action: {
        type: 'add-exercise',
        group: suggestGroup,
        label: `Añadir ${muscleGroupLabel(suggestGroup)}`,
      },
    })
  }

  const sore = checkIn?.soreGroups ?? []
  const sessionGroups = [...grouped.keys()]
  const overlap = sore.filter((g) => sessionGroups.includes(g))
  if (overlap.length > 0) {
    items.push({
      id: 'session-soreness',
      kind: 'recovery',
      title: `Molestias en ${overlap.map(muscleGroupLabel).join(', ')}`,
      body: 'Lo anotaste en el check-in. Puedes seguir con menos intensidad o cambiar de grupo. El descanso también es entrenamiento.',
      source: 'NSCA: recuperar el mismo grupo 1–3 días',
      priority: 85,
    })
  }

  if (checkIn?.restDay && session.exercises.length > 0) {
    items.push({
      id: 'session-rest-day',
      kind: 'recovery',
      title: 'Hoy lo marcaste como descanso',
      body: 'Si te encuentras bien, un estímulo suave está bien. Si no, puedes dejar la sesión para otro día.',
      source: 'ACSM: 48–72 h entre el mismo grupo si necesitas recuperar',
      priority: 80,
    })
  }

  return takeTop(items, 3)
}

export function weekAdvice(
  sessions: GymSession[],
  exercises: Exercise[],
  now = new Date(),
): AdviceItem[] {
  const week = sessionsInCurrentWeek(sessions, now)
  if (week.length === 0) return []

  const items: AdviceItem[] = []
  const stats = muscleWeekStats(sessions, exercises, now)
  const patternsHit = new Set(stats.map((s) => patternOf(s.group)))

  const needed: MovementPattern[] = ['push', 'pull', 'legs']
  const missing = needed.filter((p) => !patternsHit.has(p))
  if (missing.length > 0 && week.some((s) => s.exercises.length > 0)) {
    const first = missing[0]!
    const group = PATTERN_PRIMARY_GROUP[first]
    items.push({
      id: `week-gap-${first}`,
      kind: 'week',
      title: `Esta semana no hay ${PATTERN_LABEL[first]}`,
      body:
        missing.length > 1
          ? `También faltan: ${missing.slice(1).map((p) => PATTERN_LABEL[p]).join(', ')}. Un ejercicio de ${muscleGroupLabel(group)} cierra el hueco más grande. No hace falta copiar una rutina entera.`
          : `Un movimiento de ${muscleGroupLabel(group)} (u otro de ${PATTERN_LABEL[first]}) completa el patrón. ACSM recomienda trabajar cada grupo mayor a lo largo de la semana, no todos los días.`,
      source: 'ACSM 2011; Schoenfeld 2019 (repartir volumen ≥2 días ayuda)',
      priority: 75,
      action: {
        type: 'add-exercise',
        group,
        label: `Entrenar ${muscleGroupLabel(group)}`,
      },
    })
  }

  for (const row of stats) {
    if (row.sets >= THRESHOLDS.weeklySetsVeryHigh) {
      items.push({
        id: `week-high-${row.group}`,
        kind: 'week',
        title: `${muscleGroupLabel(row.group)}: ${row.sets} series esta semana`,
        body: `Está por encima del rango habitual (~${THRESHOLDS.weeklySetsStart}–${THRESHOLDS.weeklySetsHigh}). Más no siempre es más. Recupera o reparte.`,
        source: 'Schoenfeld 2017–18: 10–20 es un rango práctico, no un techo fijo',
        priority: 60,
      })
    } else if (row.sets > 0 && row.sets < THRESHOLDS.weeklySetsStart && row.days === 1) {
      items.push({
        id: `week-low-${row.group}`,
        kind: 'week',
        title: `${muscleGroupLabel(row.group)}: ${row.sets} series en un solo día`,
        body: `Un segundo estímulo esta semana suele facilitar llegar al rango útil (~${THRESHOLDS.weeklySetsStart}–${THRESHOLDS.weeklySetsHigh} series) sin alargar tanto la sesión de hoy.`,
        source: 'Schoenfeld 2017; ACSM 2–3 d/semana por grupo mayor',
        priority: 50,
      })
    }
  }

  return takeTop(items, 2)
}

export function recoveryAdvice(
  checkIns: DailyCheckIn[],
  healthLogs: HealthLog[],
  weightKg?: number,
): AdviceItem[] {
  const items: AdviceItem[] = []
  const recentSleep = [...checkIns]
    .filter((c) => c.sleepHours != null)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
  if (recentSleep.length > 0) {
    const avg = recentSleep.reduce((n, c) => n + (c.sleepHours ?? 0), 0) / recentSleep.length
    if (avg < THRESHOLDS.sleepMinHours) {
      items.push({
        id: 'sleep-low',
        kind: 'recovery',
        title: `Sueño medio: ${avg.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h`,
        body: `Mayo Clinic sitúa el mínimo de adultos en ${THRESHOLDS.sleepMinHours} h. Dormir poco empeora recuperación y rendimiento; no sustituye series extra.`,
        source: 'Mayo Clinic; NSCA 7–9 h con entrenamiento intenso',
        priority: 65,
      })
    }
  }

  const recentProt = [...healthLogs]
    .filter((l) => l.protein != null && l.protein > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
  if (recentProt.length > 0 && weightKg != null && weightKg > 0) {
    const avgP = recentProt.reduce((n, l) => n + (l.protein ?? 0), 0) / recentProt.length
    const gKg = avgP / weightKg
    if (gKg < THRESHOLDS.proteinGPerKgIssn) {
      items.push({
        id: 'protein-low',
        kind: 'nutrition',
        title: `Proteína ~${gKg.toLocaleString('es-ES', { maximumFractionDigits: 1 })} g/kg`,
        body: `ISSN sitúa un rango útil en ${THRESHOLDS.proteinGPerKgIssn}–2,0 g/kg si entrenas (hacia ${THRESHOLDS.proteinGPerKgHypertrophy}–2,2 g/kg si buscas ganar músculo). Es orientación, no una dieta.`,
        source: 'ISSN 2017; ISSN 2026',
        priority: 58,
      })
    }
  }

  return takeTop(items, 2)
}

export function progressionAdvice(sessions: GymSession[], exercises: Exercise[]): AdviceItem[] {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  const counts = new Map<string, number>()
  for (const s of sessions) {
    for (const se of s.exercises) {
      counts.set(se.exerciseId, (counts.get(se.exerciseId) ?? 0) + 1)
    }
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1])
  const items: AdviceItem[] = []

  for (const [exerciseId, n] of ranked.slice(0, 4)) {
    if (n < 2) continue
    const points = loadPointsForExercise(sessions, exerciseId)
    if (points.length < 2) continue
    const last = points[points.length - 1]!
    const prev = points[points.length - 2]!
    const ex = byId.get(exerciseId)
    if (!ex) continue
    if (last.topKg > 0 && last.topKg === prev.topKg && last.topReps === prev.topReps) {
      items.push({
        id: `progress-stall-${exerciseId}`,
        kind: 'progress',
        title: `${ex.name}: misma carga las últimas veces`,
        body: `${last.topReps} reps × ${String(last.topKg).replace('.', ',')} kg. Si las series salieron completas, prueba un poco más de peso o una repetición extra. No hay un salto mágico.`,
        source: 'ACSM / NSCA: sobrecarga progresiva',
        priority: 45,
      })
    }
  }

  return takeTop(items, 1)
}

export function loadPointsForExercise(
  sessions: GymSession[],
  exerciseId: string,
): { date: string; topKg: number; topReps: number }[] {
  return [...sessions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((s) => {
      const match = s.exercises.filter((e) => e.exerciseId === exerciseId)
      let topKg = 0
      let topReps = 0
      for (const se of match) {
        for (const set of se.sets) {
          if (set.kg > topKg || (set.kg === topKg && set.reps > topReps)) {
            topKg = set.kg
            topReps = set.reps
          }
        }
      }
      return { date: s.date, topKg, topReps }
    })
    .filter((p) => p.topKg > 0 || p.topReps > 0)
}

export function gymHomeAdvice(
  sessions: GymSession[],
  exercises: Exercise[],
  checkIns: DailyCheckIn[],
  now = new Date(),
): AdviceItem[] {
  const today = checkIns.find((c) => c.date === isoDate(now))
  const items: AdviceItem[] = []
  if (today?.restDay) {
    items.push({
      id: 'home-rest',
      kind: 'recovery',
      title: 'Hoy descanso, según tu check-in',
      body: today.soreGroups?.length
        ? `Molestias en ${today.soreGroups.map(muscleGroupLabel).join(', ')}. Entrena solo si te encuentras bien.`
        : 'Puedes saltarte el gym o hacer algo suave. El descanso cuenta.',
      source: 'ACSM: recuperar 48–72 h el mismo grupo si lo necesitas',
      priority: 95,
    })
  }
  items.push(...weekAdvice(sessions, exercises, now))
  items.push(...progressionAdvice(sessions, exercises))
  return takeTop(items, 3)
}

export function statsAdvice(
  sessions: GymSession[],
  exercises: Exercise[],
  checkIns: DailyCheckIn[],
  healthLogs: HealthLog[],
  weightKg?: number,
): AdviceItem[] {
  return takeTop(
    [
      ...weekAdvice(sessions, exercises),
      ...recoveryAdvice(checkIns, healthLogs, weightKg),
      ...progressionAdvice(sessions, exercises),
    ],
    3,
  )
}

function isoDate(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
