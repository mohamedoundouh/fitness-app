import { differenceInHours, endOfWeek, format, isWithinInterval, parseISO, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import { exerciseStem, isIsolationStem } from './adviceStems'
import { muscleGroupLabel } from './format'
import { templateById, todayRoutineDay } from './routineEngine'
import { effectiveSetsForGroup } from './volumeFractions'
import { latestRecoveryFromCheckIns, shouldShowRecoveryAlert } from './sleepRecovery'
import type { DailyCheckIn, Exercise, GymSession, HealthLog, RoutinePrefs, UserProfile } from './types'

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
  weeklySetsMev: 4,
  weeklySetsStart: 10,
  weeklySetsHigh: 20,
  weeklySetsVeryHigh: 25,
  frequencyUseful: 2,
  hoursSinceStimulus: 96,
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
  type: 'add-exercise' | 'open-onboarding' | 'open-routines'
  group?: string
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

function hoursSinceGroupStimulus(
  group: string,
  sessions: GymSession[],
  exercises: Exercise[],
  now = new Date(),
): number | null {
  const byId = new Map(exercises.map((e) => [e.id, e]))
  let last: string | null = null
  for (const s of sessions) {
    for (const se of s.exercises) {
      const ex = byId.get(se.exerciseId)
      if (!ex || ex.muscleGroup !== group) continue
      if (se.sets.some((set) => set.reps > 0)) last = s.date
    }
  }
  if (!last) return null
  try {
    return differenceInHours(now, parseISO(last))
  } catch {
    return null
  }
}

function sessionSetCount(session: GymSession): number {
  return session.exercises.reduce((n, se) => n + se.sets.filter((s) => s.reps > 0).length, 0)
}

function shouldSuppressPatternWarning(profile?: UserProfile, todayPlan?: ReturnType<typeof todayRoutineDay>): boolean {
  const split = profile?.preferredSplit
  if (split && split !== 'auto' && split !== 'custom') return true
  if (todayPlan?.intent && todayPlan.intent !== 'full') return true
  return false
}

export function sessionAdvice(
  session: GymSession,
  exercises: Exercise[],
  checkIn?: DailyCheckIn,
  userProfile?: UserProfile,
  routinePrefs?: RoutinePrefs,
  now = new Date(),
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

  for (const [group, row] of grouped) {
    if (row.ids.length < 2) continue
    const stems = row.stems
    const allIsolation = stems.every((s) => isIsolationStem(s))
    const hasCompound = stems.some((s) => !isIsolationStem(s))
    if (allIsolation && !hasCompound) {
      items.push({
        id: `session-only-isolation-${group}`,
        kind: 'session',
        title: `Mucho aislamiento en ${muscleGroupLabel(group)}`,
        body: 'Un press o remo (compuesto) antes del aislamiento suele rendir mejor para fuerza e hipertrofia.',
        source: 'ACSM: multiarticulares antes que aislamiento',
        priority: 72,
        action: {
          type: 'add-exercise',
          group,
          label: `Añadir compuesto de ${muscleGroupLabel(group)}`,
        },
      })
    }
  }

  const patterns = new Set(
    [...grouped.keys()].map(patternOf).filter((p) => p !== 'other' && p !== 'core'),
  )
  const todayPlan = todayRoutineDay(routinePrefs, now)
  if (session.exercises.length >= 2 && patterns.size === 1 && !shouldSuppressPatternWarning(userProfile, todayPlan)) {
    const have = [...patterns][0]!
    const missing: MovementPattern = have === 'legs' ? 'push' : have === 'push' ? 'pull' : 'legs'
    const suggestGroup = PATTERN_PRIMARY_GROUP[missing]
    items.push({
      id: `session-pattern-${missing}`,
      kind: 'session',
      title: `Hoy solo hay ${PATTERN_LABEL[have]}`,
      body: `Si esta sesión es full-body, un ejercicio de ${PATTERN_LABEL[missing]} equilibra el día. Si es un split a propósito, ignora esto.`,
      source: 'ACSM 2011: grupos mayores a lo largo de la semana',
      priority: 20,
      action: {
        type: 'add-exercise',
        group: suggestGroup,
        label: `Añadir ${muscleGroupLabel(suggestGroup)}`,
      },
    })
  }

  if (session.rpe != null && session.rpe >= 9 && sessionSetCount(session) > 16) {
    items.push({
      id: 'session-rpe-high',
      kind: 'session',
      title: `Sesión muy dura (RPE ${session.rpe})`,
      body: 'Si la calidad bajó al final, la próxima vez baja series o carga. Apunta a RIR ~2 en la última serie útil.',
      source: 'NASM RIR; autoregulación RPE',
      priority: 65,
    })
  }
  if (
    session.rpe != null &&
    session.rpe <= 6 &&
    userProfile &&
    (userProfile.goal === 'hipertrofia' || userProfile.goal === 'fuerza')
  ) {
    items.push({
      id: 'session-rpe-low',
      kind: 'session',
      title: 'Sesión cómoda',
      body: 'Si buscabas progreso, prueba acercarte a RIR 2 en la última serie de los compuestos (sin fallar todas).',
      source: 'Guías RIR / NASM',
      priority: 42,
    })
  }

  const avoid = userProfile?.avoidPatterns ?? []
  if (avoid.includes('hinge')) {
    const byId = new Map(exercises.map((e) => [e.id, e]))
    const hasHinge = session.exercises.some((se) => exerciseStem(byId.get(se.exerciseId)?.name ?? '') === 'hinge')
    if (hasHinge) {
      items.push({
        id: 'substitute-injury-hinge',
        kind: 'session',
        title: 'Evitas bisagra de cadera',
        body: 'Tienes peso muerto o similar hoy. Prensa o puente de glúteo pueden sustituir sin abandonar piernas.',
        source: 'Sustitución mismo patrón (tier B)',
        priority: 88,
        action: {
          type: 'add-exercise',
          group: 'piernas',
          label: 'Cambiar a pierna alternativa',
        },
      })
    }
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
  userProfile?: UserProfile,
  routinePrefs?: RoutinePrefs,
  now = new Date(),
): AdviceItem[] {
  const week = sessionsInCurrentWeek(sessions, now)
  const items: AdviceItem[] = []

  if (!userProfile?.onboardingComplete && sessions.length > 0) {
    items.push({
      id: 'profile-no-goal',
      kind: 'week',
      title: 'Define tu objetivo',
      body: 'Con hipertrofia, fuerza o salud cambian las series útiles y la rutina sugerida.',
      source: 'Perfil local + ACSM',
      priority: 92,
      action: { type: 'open-onboarding', label: 'Completar perfil' },
    })
  }

  if (week.length === 0) {
    if (userProfile?.onboardingComplete && userProfile.daysPerWeek) {
      const tpl = routinePrefs ? templateById(routinePrefs.templateId) : null
      items.push({
        id: 'template-suggest',
        kind: 'week',
        title: tpl ? `Plantilla ${tpl.label}` : 'Sin entrenos esta semana',
        body: `Objetivo ${userProfile.goal}, ${userProfile.daysPerWeek} días: abre Rutinas para ver la estructura.`,
        source: 'Producto; adherencia semanal',
        priority: 82,
        action: { type: 'open-routines', label: 'Ver plantilla' },
      })
    }
    return takeTop(items, 2)
  }

  const stats = muscleWeekStats(sessions, exercises, now)
  const patternsHit = new Set(stats.map((s) => patternOf(s.group)))
  const useFractional = userProfile?.goal === 'hipertrofia' || userProfile?.goal === 'perdida_grasa'

  const legPrimary =
    (stats.find((s) => s.group === 'piernas')?.sets ?? 0) + (stats.find((s) => s.group === 'glúteos')?.sets ?? 0)
  if (legPrimary < THRESHOLDS.weeklySetsMev && week.some((s) => s.exercises.length > 0)) {
    items.push({
      id: 'week-gap-legs',
      kind: 'week',
      title: 'Poca pierna esta semana',
      body: 'Sentadilla, prensa o bisagra (peso muerto) suman estímulo de tren inferior.',
      source: 'ACSM grupos mayores',
      priority: 76,
      action: { type: 'add-exercise', group: 'piernas', label: 'Entrenar piernas' },
    })
  }

  const needed: MovementPattern[] = ['push', 'pull', 'legs']
  const missing = needed.filter((p) => !patternsHit.has(p))
  for (const pattern of missing) {
    const group = PATTERN_PRIMARY_GROUP[pattern]
    const prio = pattern === 'pull' ? 74 : pattern === 'push' ? 75 : 76
    if (!week.some((s) => s.exercises.length > 0)) continue
    items.push({
      id: `week-gap-${pattern}`,
      kind: 'week',
      title:
        pattern === 'pull'
          ? 'Esta semana falta jalón'
          : `Esta semana no hay ${PATTERN_LABEL[pattern]}`,
      body:
        pattern === 'pull'
          ? 'Remo, dominadas o jalón cubren espalda y equilibran empujes.'
          : `Un movimiento de ${muscleGroupLabel(group)} completa el patrón.`,
      source: 'ACSM 2011; Schoenfeld 2019',
      priority: prio,
      action: { type: 'add-exercise', group, label: `Entrenar ${muscleGroupLabel(group)}` },
    })
  }

  const majorGroups = ['pecho', 'espalda', 'piernas', 'hombros'] as const
  for (const group of majorGroups) {
    const row = stats.find((s) => s.group === group)
    const primary = row?.sets ?? 0
    const fractional = useFractional
      ? effectiveSetsForGroup(week, exercises, group, true).fractional
      : 0
    const total = primary + fractional
    if (userProfile?.goal === 'salud' && primary === 0) {
      items.push({
        id: `week-low-${group}-health`,
        kind: 'week',
        title: `Falta ${muscleGroupLabel(group)}`,
        body: 'Para salud, trabaja todos los grupos mayores al menos 2 días/semana (1–2 series basta).',
        source: 'ACSM / HGIC salud',
        priority: 70,
        action: { type: 'add-exercise', group, label: `Añadir ${muscleGroupLabel(group)}` },
      })
    }

    if (row && row.sets >= THRESHOLDS.weeklySetsVeryHigh) {
      const fat = userProfile?.goal === 'perdida_grasa'
      items.push({
        id: `week-high-${group}`,
        kind: 'week',
        title: `${muscleGroupLabel(group)}: ${row.sets} series esta semana`,
        body: fat
          ? 'En déficit, muchas series pueden costar recuperar; prioriza calidad e intensidad (RIR 1–2).'
          : `Por encima del rango habitual (~${THRESHOLDS.weeklySetsStart}–${THRESHOLDS.weeklySetsHigh}). Más no siempre es más.`,
        source: 'Schoenfeld 2017–18; recomposición ISSN 2026',
        priority: fat ? 62 : 60,
      })
    } else if (row && row.sets > 0 && row.sets < THRESHOLDS.weeklySetsStart && row.days === 1) {
      items.push({
        id: `week-low-${row.group}`,
        kind: 'week',
        title: `${muscleGroupLabel(row.group)}: ${row.sets} series en un solo día`,
        body: `Un segundo estímulo facilita el rango útil (~${THRESHOLDS.weeklySetsStart}–${THRESHOLDS.weeklySetsHigh} series).${
          fractional > 0
            ? ` (+${fractional.toLocaleString('es-ES', { maximumFractionDigits: 1 })} indirectas esta semana)`
            : ''
        }`,
        source: 'Schoenfeld 2017; series fraccionales opcionales',
        priority: 50,
      })
    }

    if (
      row &&
      row.sets >= THRESHOLDS.weeklySetsStart &&
      row.days === 1 &&
      userProfile?.goal !== 'fuerza'
    ) {
      items.push({
        id: `week-freq-${group}`,
        kind: 'week',
        title: `${muscleGroupLabel(group)}: muchas series en un solo día`,
        body: 'Repartir en 2 sesiones suele mejorar la calidad de las repeticiones.',
        source: 'ACSM 2–3 d/grupo mayor',
        priority: 55,
      })
    }

    const hours = hoursSinceGroupStimulus(group, sessions, exercises, now)
    if (
      hours != null &&
      hours > THRESHOLDS.hoursSinceStimulus &&
      (userProfile?.daysPerWeek ?? 0) >= 3 &&
      total < THRESHOLDS.weeklySetsHigh
    ) {
      items.push({
        id: `week-since-${group}`,
        kind: 'week',
        title: `Llevas >3 días sin ${muscleGroupLabel(group)}`,
        body: 'Si buscas 2×/sem, encaja una sesión corta (2–4 series).',
        source: 'Recuperación 48–72 h',
        priority: 48,
        action: { type: 'add-exercise', group, label: `Estímulo rápido ${muscleGroupLabel(group)}` },
      })
    }
  }

  const planned = todayRoutineDay(routinePrefs, now)
  if (planned && userProfile?.onboardingComplete) {
    const today = isoDate(now)
    const todaySession = sessions.find((s) => s.date === today)
    if (!todaySession || todaySession.exercises.length === 0) {
      items.push({
        id: 'routine-today',
        kind: 'session',
        title: `Rutina de hoy: ${planned.title}`,
        body: `${planned.subtitle}. Abre el día desde Rutinas para cargar ejercicios sugeridos.`,
        source: 'Plan semanal local',
        priority: 78,
        action: { type: 'open-routines', label: 'Abrir rutina' },
      })
    }
  }

  return takeTop(items, 4)
}

export function recoveryAdvice(
  checkIns: DailyCheckIn[],
  healthLogs: HealthLog[],
  weightKg?: number,
  userProfile?: UserProfile,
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
        priority: userProfile?.goal === 'perdida_grasa' ? 70 : 65,
      })
    }
  }

  const latestCheckIn = [...checkIns].sort((a, b) => b.date.localeCompare(a.date))[0]
  if (
    latestCheckIn?.sleepHours != null &&
    latestCheckIn.sleepHours < THRESHOLDS.sleepMinHours &&
    latestCheckIn.date === isoDate(new Date())
  ) {
    items.push({
      id: 'sleep-low-today',
      kind: 'recovery',
      title: `Anoche: ${latestCheckIn.sleepHours.toLocaleString('es-ES', { maximumFractionDigits: 1 })} h`,
      body: `Por debajo de ${THRESHOLDS.sleepMinHours} h hoy. Prioriza descanso antes de apretar el volumen.`,
      source: 'Mayo Clinic; NSCA 7–9 h',
      priority: 68,
    })
  }

  const recoverySnap = latestRecoveryFromCheckIns(checkIns)
  if (shouldShowRecoveryAlert(recoverySnap, latestCheckIn?.sleepHours)) {
    if (recoverySnap.flags.includes('low_hrv')) {
      items.push({
        id: 'hrv-low',
        kind: 'recovery',
        title: 'HRV baja en el último check-in',
        body: 'Un HRV bajo junto a fatiga puede indicar que conviene bajar intensidad o dormir más. Es orientativo, no diagnóstico.',
        source: 'Señales de recuperación en check-in local',
        priority: 64,
      })
    } else if (recoverySnap.status === 'low') {
      items.push({
        id: 'recovery-low',
        kind: 'recovery',
        title: 'Recuperación baja',
        body: 'Sueño, energía o estrés del check-in sugieren ir con calma hoy. Ajusta carga si lo notas en el entreno.',
        source: 'Puntuación orientativa de recuperación',
        priority: 63,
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
      const high = userProfile?.goal === 'perdida_grasa' || userProfile?.goal === 'hipertrofia'
      items.push({
        id: 'protein-low',
        kind: 'nutrition',
        title: `Proteína ~${gKg.toLocaleString('es-ES', { maximumFractionDigits: 1 })} g/kg`,
        body: high
          ? `En déficit o hipertrofia suele ayudar acercarte a ${THRESHOLDS.proteinGPerKgHypertrophy}–2,2 g/kg (ISSN 2026).`
          : `ISSN sitúa un rango útil en ${THRESHOLDS.proteinGPerKgIssn}–2,0 g/kg si entrenas.`,
        source: 'ISSN 2017; ISSN 2026',
        priority: userProfile?.goal === 'perdida_grasa' ? 62 : 58,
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
        body: `${last.topReps} reps × ${String(last.topKg).replace('.', ',')} kg. Si las series salieron completas, prueba un poco más de peso o una repetición extra. O sustituye por un ejercicio del mismo patrón (tier A).`,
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
  userProfile?: UserProfile,
  routinePrefs?: RoutinePrefs,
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
  items.push(...weekAdvice(sessions, exercises, userProfile, routinePrefs, now))
  items.push(...progressionAdvice(sessions, exercises))
  return takeTop(items, 3)
}

export function statsAdvice(
  sessions: GymSession[],
  exercises: Exercise[],
  checkIns: DailyCheckIn[],
  healthLogs: HealthLog[],
  weightKg?: number,
  userProfile?: UserProfile,
  routinePrefs?: RoutinePrefs,
): AdviceItem[] {
  return takeTop(
    [
      ...weekAdvice(sessions, exercises, userProfile, routinePrefs),
      ...recoveryAdvice(checkIns, healthLogs, weightKg, userProfile),
      ...progressionAdvice(sessions, exercises),
    ],
    4,
  )
}

function isoDate(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}
