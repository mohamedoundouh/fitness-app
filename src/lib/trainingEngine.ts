import type { AvoidPattern, EquipmentTag, Exercise, GymSession, UserProfile, WorkoutSet } from './types'
import { estimateOneRepMaxEpley, bestEstimatedOneRmFromSets } from './strength'

export interface ExerciseTrainingMeta {
  patterns: AvoidPattern[]
  equipment: EquipmentTag[]
  /** Peso corporal viable sin material extra. */
  bodyweightOk: boolean
}

const FULL_GYM: EquipmentTag[] = ['full_gym', 'barbell_rack', 'dumbbells_bench', 'cables', 'bodyweight_only']

/** Metadatos por nombre normalizado (catálogo seed + usuarios). */
const META_BY_NAME: Record<string, ExerciseTrainingMeta> = {
  dominadas: { patterns: ['vertical_pull'], equipment: ['bodyweight_only', 'full_gym', 'cables'], bodyweightOk: true },
  'remo con barra': { patterns: ['vertical_pull'], equipment: ['barbell_rack', 'full_gym', 'dumbbells_bench'], bodyweightOk: false },
  'curl de biceps': { patterns: [], equipment: ['dumbbells_bench', 'full_gym', 'cables'], bodyweightOk: false },
  'curl de bíceps': { patterns: [], equipment: ['dumbbells_bench', 'full_gym', 'cables'], bodyweightOk: false },
  'press frances': { patterns: [], equipment: ['barbell_rack', 'dumbbells_bench', 'full_gym'], bodyweightOk: false },
  'press francés': { patterns: [], equipment: ['barbell_rack', 'dumbbells_bench', 'full_gym'], bodyweightOk: false },
  'press banca': { patterns: ['horizontal_press'], equipment: ['barbell_rack', 'full_gym', 'dumbbells_bench'], bodyweightOk: false },
  sentadilla: { patterns: ['squat'], equipment: ['barbell_rack', 'full_gym', 'bodyweight_only'], bodyweightOk: true },
  'peso muerto': { patterns: ['hinge'], equipment: ['barbell_rack', 'full_gym'], bodyweightOk: false },
  'press militar': { patterns: ['vertical_press', 'overhead'], equipment: ['barbell_rack', 'full_gym', 'dumbbells_bench'], bodyweightOk: false },
  plancha: { patterns: [], equipment: ['bodyweight_only', 'full_gym'], bodyweightOk: true },
  'hip thrust': { patterns: ['hinge'], equipment: ['barbell_rack', 'full_gym', 'dumbbells_bench'], bodyweightOk: true },
}

const DEFAULT_META: ExerciseTrainingMeta = {
  patterns: [],
  equipment: FULL_GYM,
  bodyweightOk: true,
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

export function exerciseTrainingMeta(exercise: Pick<Exercise, 'name'>): ExerciseTrainingMeta {
  const key = normalizeName(exercise.name)
  return META_BY_NAME[key] ?? DEFAULT_META
}

export function exerciseMatchesAvoidPatterns(exercise: Pick<Exercise, 'name'>, avoid?: AvoidPattern[]): boolean {
  if (!avoid?.length) return false
  const patterns = exerciseTrainingMeta(exercise).patterns
  return patterns.some((p) => avoid.includes(p))
}

export function userHasEquipment(userEquipment: EquipmentTag[] | undefined, required: EquipmentTag[]): boolean {
  if (!userEquipment?.length) return true
  const have = new Set(userEquipment)
  return required.some((tag) => have.has(tag))
}

export function isExerciseAllowedForEquipment(exercise: Pick<Exercise, 'name'>, profile?: UserProfile): boolean {
  const tags = profile?.equipment
  if (!tags?.length) return true
  const meta = exerciseTrainingMeta(exercise)
  return userHasEquipment(tags, meta.equipment)
}

/** Viaje / sin material: solo `bodyweight_only` en perfil. */
export function isTravelBodyweightMode(profile?: UserProfile): boolean {
  const eq = profile?.equipment
  if (!eq?.length) return false
  return eq.length === 1 && eq[0] === 'bodyweight_only'
}

export function filterCatalogForProfile(catalog: Exercise[], profile?: UserProfile): Exercise[] {
  const avoidGroups = new Set(profile?.avoidMuscleGroups ?? [])
  return catalog.filter((ex) => {
    if (avoidGroups.has(ex.muscleGroup)) return false
    if (exerciseMatchesAvoidPatterns(ex, profile?.avoidPatterns)) return false
    if (!isExerciseAllowedForEquipment(ex, profile)) return false
    if (isTravelBodyweightMode(profile) && !exerciseTrainingMeta(ex).bodyweightOk) return false
    return true
  })
}

export function substituteExercise(
  blocked: Exercise,
  catalog: Exercise[],
  profile?: UserProfile,
): Exercise | undefined {
  const pool = filterCatalogForProfile(catalog, profile)
  const group = blocked.muscleGroup
  const blockedPatterns = new Set(exerciseTrainingMeta(blocked).patterns)
  const sameGroup = pool.filter((e) => e.id !== blocked.id && e.muscleGroup === group)
  if (sameGroup.length) return sameGroup[0]
  if (blockedPatterns.size) {
    const noOverlap = pool.find((e) => {
      const p = exerciseTrainingMeta(e).patterns
      return !p.some((pat) => blockedPatterns.has(pat))
    })
    if (noOverlap) return noOverlap
  }
  return pool.find((e) => e.id !== blocked.id)
}

/** Sugerencia corta de sesión solo con peso corporal (viaje). */
export function suggestBodyweightSession(catalog: Exercise[], profile?: UserProfile): Exercise[] {
  const pool = filterCatalogForProfile(catalog, profile).filter((e) => exerciseTrainingMeta(e).bodyweightOk)
  const prefer = ['sentadilla', 'dominadas', 'plancha', 'press banca', 'press militar']
  const picked: Exercise[] = []
  const used = new Set<string>()
  for (const seed of prefer) {
    const n = normalizeName(seed)
    const match =
      pool.find((e) => normalizeName(e.name) === n) ??
      pool.find((e) => normalizeName(e.name).includes(n))
    if (match && !used.has(match.id)) {
      picked.push(match)
      used.add(match.id)
    }
  }
  for (const ex of pool) {
    if (picked.length >= 6) break
    if (used.has(ex.id)) continue
    picked.push(ex)
    used.add(ex.id)
  }
  return picked.slice(0, 6)
}

export interface LoadSuggestion {
  direction: 'up' | 'down' | 'hold'
  percent?: number
  hintSimple: string
  hintExpert: string
}

/** Ajuste orientativo según RPE de la última sesión con ese ejercicio. */
export function loadSuggestionFromSessionRpe(rpe: number | undefined): LoadSuggestion | null {
  if (rpe == null || !Number.isFinite(rpe)) return null
  if (rpe >= 9) {
    return {
      direction: 'down',
      percent: 7.5,
      hintSimple: 'La última vez fue muy dura: prueba un poco menos de peso.',
      hintExpert: `RPE ${rpe} en la sesión anterior → baja carga ~5–10 % o deja 1–2 reps más en reserva.`,
    }
  }
  if (rpe >= 8) {
    return {
      direction: 'hold',
      hintSimple: 'Mantén el peso; fue una sesión exigente.',
      hintExpert: `RPE ${rpe}: mantén serie de referencia; no subas hasta RPE ≤7 en la misma plantilla.`,
    }
  }
  if (rpe <= 6) {
    return {
      direction: 'up',
      percent: 3,
      hintSimple: 'La última vez fue fácil: puedes subir un poco el peso.',
      hintExpert: `RPE ${rpe}: sube ~2,5–5 % en compuestos si la técnica se mantiene.`,
    }
  }
  return {
    direction: 'hold',
    hintSimple: 'Mantén el peso de la última vez.',
    hintExpert: `RPE ${rpe}: zona de mantenimiento; progresa con reps o +1,25 kg en accesorios.`,
  }
}

export function formatLoadSuggestion(profile: UserProfile | undefined, suggestion: LoadSuggestion): string {
  const expert = profile?.uiMode === 'expert'
  return expert ? suggestion.hintExpert : suggestion.hintSimple
}

export function lastSessionRpeBefore(
  sessions: GymSession[],
  exerciseId: string,
  beforeSessionId?: string,
): number | undefined {
  const sorted = [...sessions].sort((a, b) => b.date.localeCompare(a.date))
  for (const session of sorted) {
    if (session.id === beforeSessionId) continue
    const has = session.exercises.some((e) => e.exerciseId === exerciseId && e.sets.length > 0)
    if (!has) continue
    return session.rpe
  }
  return undefined
}

export type PersonalRecordKind = 'e1rm' | 'weight_reps'

export interface PersonalRecordResult {
  isPr: boolean
  kind?: PersonalRecordKind
}

export function bestHistoricalSetLoad(
  sessions: GymSession[],
  exerciseId: string,
  exceptSessionId?: string,
): { reps: number; kg: number; score: number } | null {
  let best: { reps: number; kg: number; score: number } | null = null
  for (const session of sessions) {
    if (session.id === exceptSessionId) continue
    for (const se of session.exercises) {
      if (se.exerciseId !== exerciseId) continue
      for (const set of se.sets) {
        if (set.reps <= 0) continue
        const score = set.kg > 0 ? set.kg * set.reps : set.reps
        if (best == null || score > best.score) best = { reps: set.reps, kg: set.kg, score }
      }
    }
  }
  return best
}

export function bestHistoricalE1Rm(
  sessions: GymSession[],
  exerciseId: string,
  exceptSessionId?: string,
): number | null {
  const sets: Pick<WorkoutSet, 'reps' | 'kg'>[] = []
  for (const session of sessions) {
    if (session.id === exceptSessionId) continue
    for (const se of session.exercises) {
      if (se.exerciseId !== exerciseId) continue
      sets.push(...se.sets)
    }
  }
  return bestEstimatedOneRmFromSets(sets)
}

export function detectSetPersonalRecord(
  set: Pick<WorkoutSet, 'reps' | 'kg'>,
  sessions: GymSession[],
  exerciseId: string,
  sessionId: string,
): PersonalRecordResult {
  if (set.reps <= 0) return { isPr: false }
  const histE1 = bestHistoricalE1Rm(sessions, exerciseId, sessionId)
  const newE1 = estimateOneRepMaxEpley(set.kg, set.reps)
  if (set.kg > 0 && newE1 != null && (histE1 == null || newE1 > histE1 + 0.05)) {
    return { isPr: true, kind: 'e1rm' }
  }
  const histLoad = bestHistoricalSetLoad(sessions, exerciseId, sessionId)
  const newScore = set.kg > 0 ? set.kg * set.reps : set.reps
  if (histLoad == null) {
    return { isPr: true, kind: set.kg > 0 ? 'weight_reps' : 'weight_reps' }
  }
  if (newScore > histLoad.score) {
    return { isPr: true, kind: 'weight_reps' }
  }
  return { isPr: false }
}