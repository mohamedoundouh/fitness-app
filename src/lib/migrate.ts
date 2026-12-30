import { DEFAULT_MUSCLE_GROUPS, createDefaultData } from './defaults'
import { defaultRoutinePrefs, normalizeTemplateId } from './routineEngine'
import { hasCheckInValues } from './checkin'
import type {
  ActivityLevel,
  AppData,
  BodyMeasures,
  DailyCheckIn,
  DailyHabits,
  Exercise,
  CardioBlock,
  ExerciseCategory,
  GymSession,
  HealthLog,
  MetabolicSex,
  QuickMeal,
  Supplement,
  SupplementDayLog,
  SupplementKind,
  SupplementSchedule,
  AvoidPattern,
  EquipmentTag,
  ExperienceLevel,
  MobilityBlock,
  PreferredSplit,
  QuickSessionTemplateId,
  RoutinePrefs,
  Scale5,
  SessionBlock,
  SessionExercise,
  TrainingGoal,
  UserProfile,
  WorkoutSet,
} from './types'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function safeSets(sets: unknown): WorkoutSet[] {
  if (!Array.isArray(sets)) return []
  return sets
    .filter((s): s is WorkoutSet => !!s && typeof s === 'object' && 'id' in s)
    .map((s) => ({
      id: String((s as WorkoutSet).id || crypto.randomUUID()),
      reps: Math.max(0, Number((s as WorkoutSet).reps) || 0),
      kg: Math.max(0, Number((s as WorkoutSet).kg) || 0),
    }))
}

const EXERCISE_CATEGORIES = new Set<ExerciseCategory>(['strength', 'cardio', 'mobility'])
const QUICK_TEMPLATES = new Set<QuickSessionTemplateId>(['fuerza', 'hiit', 'movilidad'])

function safeExerciseCategory(v: unknown): ExerciseCategory | undefined {
  if (typeof v !== 'string') return undefined
  return EXERCISE_CATEGORIES.has(v as ExerciseCategory) ? (v as ExerciseCategory) : undefined
}

function safeSessionExercises(list: unknown): SessionExercise[] {
  if (!Array.isArray(list)) return []
  return list
    .filter((e): e is SessionExercise => !!e && typeof e === 'object' && 'id' in e)
    .map((e) => ({
      id: String(e.id || crypto.randomUUID()),
      exerciseId: String(e.exerciseId ?? ''),
      sets: safeSets(e.sets),
      category: safeExerciseCategory((e as SessionExercise).category),
      durationMinutes: bounded(numOpt((e as SessionExercise).durationMinutes), 1, 600),
    }))
}

function safeSessionBlocks(raw: unknown): SessionBlock[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const blocks: SessionBlock[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object' || !('kind' in item)) continue
    const kind = String((item as SessionBlock).kind)
    const id = String((item as SessionBlock).id || crypto.randomUUID())
    const durationMinutes = bounded(numOpt((item as CardioBlock | MobilityBlock).durationMinutes), 1, 600)
    if (durationMinutes == null) continue
    if (kind === 'cardio') {
      const c = item as CardioBlock
      blocks.push({
        id,
        kind: 'cardio',
        durationMinutes,
        distanceKm: bounded(numOpt(c.distanceKm), 0.01, 500),
        avgHeartRateBpm: bounded(numOpt(c.avgHeartRateBpm), 40, 230),
        maxHeartRateBpm: bounded(numOpt(c.maxHeartRateBpm), 40, 250),
        label: typeof c.label === 'string' ? c.label.slice(0, 80) : undefined,
      })
    } else if (kind === 'mobility') {
      const m = item as MobilityBlock
      blocks.push({
        id,
        kind: 'mobility',
        durationMinutes,
        label: typeof m.label === 'string' ? m.label.slice(0, 80) : undefined,
      })
    }
  }
  return blocks.length ? blocks : undefined
}

function mergeSessions(sessions: GymSession[]): GymSession[] {
  const byDate = new Map<string, GymSession>()
  for (const session of sessions) {
    const prev = byDate.get(session.date)
    if (!prev) {
      byDate.set(session.date, session)
      continue
    }
    const richer = session.exercises.length >= prev.exercises.length ? session : prev
    const other = richer === session ? prev : session
    const seen = new Set(richer.exercises.map((e) => e.id))
    const blockIds = new Set((richer.blocks ?? []).map((b) => b.id))
    const mergedBlocks = [
      ...(richer.blocks ?? []),
      ...(other.blocks ?? []).filter((b) => !blockIds.has(b.id)),
    ]
    byDate.set(session.date, {
      ...richer,
      rpe: richer.rpe ?? other.rpe,
      quickTemplateId: richer.quickTemplateId ?? other.quickTemplateId,
      blocks: mergedBlocks.length ? mergedBlocks : undefined,
      exercises: [...richer.exercises, ...other.exercises.filter((e) => !seen.has(e.id))],
    })
  }
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date))
}

function safeSessions(sessions: unknown): GymSession[] {
  if (!Array.isArray(sessions)) return []
  const cleaned = sessions
    .filter((s): s is GymSession => !!s && typeof s === 'object' && 'id' in s && typeof s.date === 'string')
    .filter((s) => ISO_DATE.test(s.date))
    .map((s) => {
      const quick =
        typeof (s as GymSession).quickTemplateId === 'string' &&
        QUICK_TEMPLATES.has((s as GymSession).quickTemplateId as QuickSessionTemplateId)
          ? ((s as GymSession).quickTemplateId as QuickSessionTemplateId)
          : undefined
      return {
        id: String(s.id || crypto.randomUUID()),
        date: s.date,
        exercises: safeSessionExercises(s.exercises),
        blocks: safeSessionBlocks((s as GymSession).blocks),
        quickTemplateId: quick,
        rpe: bounded(numOpt((s as GymSession).rpe), 1, 10),
      }
    })
  return mergeSessions(cleaned)
}

function safeQuickMeals(raw: unknown): QuickMeal[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const meals: QuickMeal[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const m = item as QuickMeal
    const name = typeof m.name === 'string' ? m.name.trim().slice(0, 80) : ''
    const calories = bounded(numOpt(m.calories), 0, 5000)
    if (!name || calories == null) continue
    meals.push({
      id: String(m.id || crypto.randomUUID()),
      name,
      calories,
      protein: bounded(numOpt(m.protein), 0, 500),
      carbs: bounded(numOpt(m.carbs), 0, 500),
      fat: bounded(numOpt(m.fat), 0, 500),
      ...(m.approximate === true ? { approximate: true } : {}),
    })
  }
  return meals.length ? meals : undefined
}

function mergeQuickMeals(a?: QuickMeal[], b?: QuickMeal[]): QuickMeal[] | undefined {
  const ids = new Set<string>()
  const merged: QuickMeal[] = []
  for (const list of [a, b]) {
    if (!list) continue
    for (const meal of list) {
      if (ids.has(meal.id)) continue
      ids.add(meal.id)
      merged.push(meal)
    }
  }
  return merged.length ? merged : undefined
}

function mergeHealthLogs(logs: HealthLog[]): HealthLog[] {
  const byDate = new Map<string, HealthLog>()
  for (const log of logs) {
    const prev = byDate.get(log.date)
    if (!prev) {
      byDate.set(log.date, log)
      continue
    }
    byDate.set(log.date, {
      id: prev.id,
      date: log.date,
      weightKg: log.weightKg ?? prev.weightKg,
      bodyFat: log.bodyFat ?? prev.bodyFat,
      calories: log.calories ?? prev.calories,
      protein: log.protein ?? prev.protein,
      carbs: log.carbs ?? prev.carbs,
      fat: log.fat ?? prev.fat,
      restingHeartRateBpm: log.restingHeartRateBpm ?? prev.restingHeartRateBpm,
      hrvMs: log.hrvMs ?? prev.hrvMs,
      quickMeals: mergeQuickMeals(log.quickMeals, prev.quickMeals),
    })
  }
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date))
}

function safeHealthLogs(logs: unknown): HealthLog[] {
  if (!Array.isArray(logs)) return []
  const cleaned = logs
    .filter((l): l is HealthLog => !!l && typeof l === 'object' && 'id' in l && typeof l.date === 'string')
    .filter((l) => ISO_DATE.test(l.date))
    .map((l) => ({
      id: String(l.id || crypto.randomUUID()),
      date: l.date,
      weightKg: bounded(numOpt(l.weightKg), 20, 400),
      bodyFat: bounded(numOpt(l.bodyFat), 0, 80),
      calories: bounded(numOpt(l.calories), 0, 20000),
      protein: bounded(numOpt(l.protein), 0, 1000),
      carbs: bounded(numOpt(l.carbs), 0, 2000),
      fat: bounded(numOpt(l.fat), 0, 1000),
      restingHeartRateBpm: bounded(numOpt((l as HealthLog).restingHeartRateBpm), 35, 120),
      hrvMs: bounded(numOpt((l as HealthLog).hrvMs), 5, 250),
      quickMeals: safeQuickMeals((l as HealthLog).quickMeals),
    }))
  return mergeHealthLogs(cleaned)
}

const SUPPLEMENT_KINDS = new Set<SupplementKind>([
  'vitamin',
  'mineral',
  'protein',
  'creatine',
  'omega3',
  'other',
])
const SUPPLEMENT_SCHEDULES = new Set<SupplementSchedule>([
  'morning',
  'midday',
  'evening',
  'workout',
  'bedtime',
])

function safeSupplements(raw: unknown): Supplement[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const list: Supplement[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const s = item as Supplement
    const name = typeof s.name === 'string' ? s.name.trim().slice(0, 80) : ''
    const dose = typeof s.dose === 'string' ? s.dose.trim().slice(0, 40) : ''
    const kind = SUPPLEMENT_KINDS.has(s.kind as SupplementKind) ? s.kind : 'other'
    const schedule = SUPPLEMENT_SCHEDULES.has(s.schedule as SupplementSchedule)
      ? s.schedule
      : 'morning'
    if (!name || !dose) continue
    list.push({
      id: String(s.id || crypto.randomUUID()),
      name,
      kind,
      dose,
      schedule,
    })
  }
  return list.length ? list.slice(0, 24) : undefined
}

function safeSupplementDayLogs(raw: unknown): SupplementDayLog[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const byDate = new Map<string, Set<string>>()
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const row = item as SupplementDayLog
    if (typeof row.date !== 'string' || !ISO_DATE.test(row.date)) continue
    const taken = Array.isArray(row.takenSupplementIds)
      ? row.takenSupplementIds.map((id) => String(id)).filter(Boolean)
      : []
    if (!taken.length) continue
    const set = byDate.get(row.date) ?? new Set<string>()
    for (const id of taken) set.add(id)
    byDate.set(row.date, set)
  }
  if (!byDate.size) return undefined
  return [...byDate.entries()]
    .map(([date, ids]) => ({ date, takenSupplementIds: [...ids].slice(0, 48) }))
    .sort((a, b) => b.date.localeCompare(a.date))
}

function safeMetabolicSex(v: unknown): MetabolicSex | undefined {
  return v === 'male' || v === 'female' ? v : undefined
}

function numOpt(v: unknown): number | undefined {
  if (v == null || v === '') return undefined
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

function bounded(v: number | undefined, min: number, max: number): number | undefined {
  if (v == null) return undefined
  if (v < min || v > max) return undefined
  return v
}

function safeExercises(list: unknown, fallback: Exercise[]): Exercise[] {
  if (!Array.isArray(list)) return fallback
  const seen = new Set<string>()
  const exercises: Exercise[] = []
  for (const raw of list) {
    if (!raw || typeof raw !== 'object' || !('id' in raw)) continue
    const id = String((raw as Exercise).id || crypto.randomUUID())
    if (seen.has(id)) continue
    seen.add(id)
    exercises.push({
      id,
      name: String((raw as Exercise).name ?? '').trim() || 'Sin nombre',
      muscleGroup: String((raw as Exercise).muscleGroup ?? 'otros').trim().toLowerCase() || 'otros',
      category: safeExerciseCategory((raw as Exercise).category),
    })
  }
  return exercises
}

const ACTIVITY_LEVELS = new Set<ActivityLevel>(['sedentary', 'light', 'active', 'very_active'])

function scale5(v: unknown): Scale5 | undefined {
  const n = bounded(numOpt(v), 1, 5)
  if (n == null) return undefined
  return Math.round(n) as Scale5
}

function safeActivity(v: unknown): ActivityLevel | undefined {
  if (typeof v !== 'string') return undefined
  return ACTIVITY_LEVELS.has(v as ActivityLevel) ? (v as ActivityLevel) : undefined
}

function safeMeasures(raw: unknown): BodyMeasures | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const m = raw as BodyMeasures
  const next: BodyMeasures = {
    waistCm: bounded(numOpt(m.waistCm), 20, 200),
    chestCm: bounded(numOpt(m.chestCm), 20, 200),
    hipsCm: bounded(numOpt(m.hipsCm), 20, 200),
    neckCm: bounded(numOpt(m.neckCm), 10, 80),
    thighCm: bounded(numOpt(m.thighCm), 20, 120),
  }
  return Object.values(next).some((v) => v != null) ? next : undefined
}

function safeSoreGroups(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const groups = [...new Set(raw.map((g) => String(g).trim().toLowerCase()).filter(Boolean))]
  return groups.length ? groups.slice(0, 20) : undefined
}

function safeDailyHabits(raw: unknown): DailyHabits | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const h = raw as DailyHabits
  const next: DailyHabits = {
    breathingMinutes: bounded(numOpt(h.breathingMinutes), 1, 120),
    meditationMinutes: bounded(numOpt(h.meditationMinutes), 1, 120),
    customDone: h.customDone === true ? true : h.customDone === false ? false : undefined,
  }
  return Object.values(next).some((v) => v != null) ? next : undefined
}

function mergeHabits(a?: DailyHabits, b?: DailyHabits): DailyHabits | undefined {
  const merged = { ...b, ...a }
  return safeDailyHabits(merged)
}

function mergeCheckIns(logs: DailyCheckIn[]): DailyCheckIn[] {
  const byDate = new Map<string, DailyCheckIn>()
  for (const log of logs) {
    const prev = byDate.get(log.date)
    if (!prev) {
      byDate.set(log.date, log)
      continue
    }
    byDate.set(log.date, {
      id: prev.id,
      date: log.date,
      mood: log.mood ?? prev.mood,
      sleepHours: log.sleepHours ?? prev.sleepHours,
      sleepInBedHours: log.sleepInBedHours ?? prev.sleepInBedHours,
      sleepQuality: log.sleepQuality ?? prev.sleepQuality,
      steps: log.steps ?? prev.steps,
      activityLevel: log.activityLevel ?? prev.activityLevel,
      waterMl: log.waterMl ?? prev.waterMl,
      energy: log.energy ?? prev.energy,
      stress: log.stress ?? prev.stress,
      restingHeartRateBpm: log.restingHeartRateBpm ?? prev.restingHeartRateBpm,
      hrvMs: log.hrvMs ?? prev.hrvMs,
      measures: { ...prev.measures, ...log.measures },
      soreGroups: [...new Set([...(prev.soreGroups ?? []), ...(log.soreGroups ?? [])])],
      restDay: log.restDay ?? prev.restDay,
      habits: mergeHabits(log.habits, prev.habits),
    })
  }
  return [...byDate.values()].filter(hasCheckInValues).sort((a, b) => b.date.localeCompare(a.date))
}

function safeCheckIns(logs: unknown): DailyCheckIn[] {
  if (!Array.isArray(logs)) return []
  const cleaned = logs
    .filter((l): l is DailyCheckIn => !!l && typeof l === 'object' && 'id' in l && typeof l.date === 'string')
    .filter((l) => ISO_DATE.test(l.date))
    .map((l) => {
      const restDay = l.restDay === true ? true : l.restDay === false ? false : undefined
      const entry: DailyCheckIn = {
        id: String(l.id || crypto.randomUUID()),
        date: l.date,
        mood: scale5(l.mood),
        sleepHours: bounded(numOpt(l.sleepHours), 0, 24),
        sleepInBedHours: bounded(numOpt((l as DailyCheckIn).sleepInBedHours), 0, 24),
        sleepQuality: scale5(l.sleepQuality),
        steps: bounded(numOpt(l.steps), 0, 200000),
        activityLevel: safeActivity(l.activityLevel),
        waterMl: bounded(numOpt(l.waterMl), 0, 20000),
        energy: scale5(l.energy),
        stress: scale5(l.stress),
        restingHeartRateBpm: bounded(numOpt((l as DailyCheckIn).restingHeartRateBpm), 35, 120),
        hrvMs: bounded(numOpt((l as DailyCheckIn).hrvMs), 5, 250),
        measures: safeMeasures(l.measures),
        soreGroups: safeSoreGroups(l.soreGroups),
        restDay,
        habits: safeDailyHabits((l as DailyCheckIn).habits),
      }
      return entry
    })
  return mergeCheckIns(cleaned)
}

function mergeMuscleGroups(stored: unknown): string[] {
  const extras = Array.isArray(stored)
    ? stored.map((g) => String(g).trim().toLowerCase()).filter(Boolean)
    : []
  const merged: string[] = [...DEFAULT_MUSCLE_GROUPS]
  for (const group of extras) {
    if (!merged.includes(group)) merged.push(group)
  }
  return merged
}

const GOALS = new Set<TrainingGoal>(['hipertrofia', 'fuerza', 'perdida_grasa', 'salud'])
const EXPERIENCE = new Set<ExperienceLevel>(['beginner', 'intermediate', 'advanced'])
const EQUIPMENT = new Set<EquipmentTag>([
  'full_gym',
  'dumbbells_bench',
  'barbell_rack',
  'cables',
  'bodyweight_only',
])
const AVOID = new Set<AvoidPattern>([
  'squat',
  'hinge',
  'horizontal_press',
  'vertical_press',
  'vertical_pull',
  'overhead',
])
const SPLITS = new Set<PreferredSplit>(['auto', 'full_body', 'upper_lower', 'ppl', 'custom'])

function safeStringList<T extends string>(raw: unknown, allowed: Set<T>, max: number): T[] | undefined {
  if (!Array.isArray(raw)) return undefined
  const list = [...new Set(raw.map((v) => String(v).trim()).filter((v) => allowed.has(v as T)))] as T[]
  return list.length ? list.slice(0, max) : undefined
}

function safeUserProfile(raw: unknown): UserProfile | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const u = raw as UserProfile
  const displayName = String(u.displayName ?? '').trim()
  const goal = GOALS.has(u.goal as TrainingGoal) ? (u.goal as TrainingGoal) : 'hipertrofia'
  if (!displayName) return undefined
  const days = bounded(numOpt(u.daysPerWeek), 2, 6)
  const rawRecord = raw as Record<string, unknown>
  let uiMode: UserProfile['uiMode']
  if ('uiMode' in rawRecord) {
    const m = rawRecord.uiMode
    if (m === 'simple' || m === 'expert') uiMode = m
  }
  let themePreference: UserProfile['themePreference']
  if ('themePreference' in rawRecord) {
    const t = rawRecord.themePreference
    if (t === 'light' || t === 'dark' || t === 'system') themePreference = t
  }
  return {
    displayName: displayName.slice(0, 80),
    goal,
    experience: EXPERIENCE.has(u.experience as ExperienceLevel) ? u.experience : undefined,
    daysPerWeek: days != null ? Math.round(days) : undefined,
    equipment: safeStringList(u.equipment, EQUIPMENT, 6),
    avoidPatterns: safeStringList(u.avoidPatterns, AVOID, 6),
    avoidMuscleGroups: Array.isArray(u.avoidMuscleGroups)
      ? [
          ...new Set(
            u.avoidMuscleGroups.map((g) => String(g).trim().toLowerCase()).filter(Boolean),
          ),
        ].slice(0, 12)
      : undefined,
    preferredSplit: SPLITS.has(u.preferredSplit as PreferredSplit) ? u.preferredSplit : undefined,
    restingHeartRateBpm: bounded(numOpt(u.restingHeartRateBpm), 35, 120),
    maxHeartRateBpm: bounded(numOpt(u.maxHeartRateBpm), 100, 230),
    customHabitLabel:
      typeof u.customHabitLabel === 'string' && u.customHabitLabel.trim()
        ? u.customHabitLabel.trim().slice(0, 40)
        : undefined,
    onboardingComplete: u.onboardingComplete === true,
    pinSalt: typeof u.pinSalt === 'string' ? u.pinSalt : undefined,
    pinHash: typeof u.pinHash === 'string' ? u.pinHash : undefined,
    ...(uiMode !== undefined ? { uiMode } : {}),
    ...(themePreference !== undefined ? { themePreference } : {}),
    createdAt: typeof u.createdAt === 'string' ? u.createdAt : new Date().toISOString(),
  }
}

function safeRoutinePrefs(raw: unknown, goal: TrainingGoal): RoutinePrefs | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const r = raw as RoutinePrefs
  const templateId = normalizeTemplateId(String(r.templateId), goal)
  const days = Array.isArray(r.activeWeekdays)
    ? [...new Set(r.activeWeekdays.map((d) => Math.round(Number(d))).filter((d) => d >= 1 && d <= 7))]
    : []
  const fallback = defaultRoutinePrefs({ goal, experience: 'beginner', daysPerWeek: 3 })
  return {
    templateId,
    activeWeekdays: days.length ? days : fallback.activeWeekdays,
  }
}

export function normalizeAppData(stored: Partial<AppData> | undefined): AppData {
  const defaults = createDefaultData()
  if (!stored) return defaults

  const hasStoredExercises = Array.isArray(stored.exercises)
  const exercises = hasStoredExercises ? safeExercises(stored.exercises, []) : defaults.exercises

  const height = Number(stored.profile?.heightCm)
  const heightCm = Number.isFinite(height) && height >= 100 && height <= 250 ? height : defaults.profile.heightCm

  const userProfile = safeUserProfile((stored as Partial<AppData>).userProfile)
  const goal = userProfile?.goal ?? 'hipertrofia'

  return {
    muscleGroups: mergeMuscleGroups(stored.muscleGroups),
    exercises,
    sessions: safeSessions(stored.sessions),
    profile: {
      heightCm,
      baselineBodyFat: bounded(numOpt(stored.profile?.baselineBodyFat), 0, 80),
      birthYear: bounded(numOpt(stored.profile?.birthYear), 1920, new Date().getFullYear() - 10),
      sex: safeMetabolicSex(stored.profile?.sex),
    },
    userProfile,
    routinePrefs: safeRoutinePrefs((stored as Partial<AppData>).routinePrefs, goal),
    healthLogs: safeHealthLogs(stored.healthLogs),
    checkIns: safeCheckIns((stored as Partial<AppData>).checkIns),
    supplements: safeSupplements((stored as Partial<AppData>).supplements),
    supplementDayLogs: safeSupplementDayLogs((stored as Partial<AppData>).supplementDayLogs),
  }
}
