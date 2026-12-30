import { addDays, format, getISODay, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import type {
  Exercise,
  ExperienceLevel,
  RoutinePrefs,
  RoutineTemplateId,
  TrainingGoal,
  UserProfile,
} from './types'
import {
  filterCatalogForProfile,
  isTravelBodyweightMode,
  substituteExercise,
} from './trainingEngine'

export interface RoutineDayPlan {
  weekday: number
  title: string
  subtitle: string
  intent?: 'full' | 'push' | 'pull' | 'legs' | 'upper' | 'lower'
  focusGroups: string[]
  seedNames: string[]
}

export interface RoutineTemplate {
  id: RoutineTemplateId
  label: string
  description: string
  goalHint: TrainingGoal[]
  days: RoutineDayPlan[]
}

export const ROUTINE_TEMPLATES: RoutineTemplate[] = [
  {
    id: 'full_body_hypertrophy',
    label: 'Base hipertrofia — cuerpo completo',
    description: '3 días · principiante · RIR 2–3 · 6–7 ejercicios por sesión.',
    goalHint: ['hipertrofia'],
    days: [
      {
        weekday: 1,
        title: 'Full A',
        subtitle: 'Pierna + empuje + jalón',
        intent: 'full',
        focusGroups: ['piernas', 'pecho', 'espalda', 'hombros', 'bíceps', 'tríceps', 'core'],
        seedNames: ['Sentadilla', 'Press banca', 'Remo con barra', 'Press militar', 'Curl de bíceps', 'Press francés', 'Plancha'],
      },
      {
        weekday: 3,
        title: 'Full B',
        subtitle: 'Bisagra + inclinado + dominadas',
        intent: 'full',
        focusGroups: ['piernas', 'glúteos', 'pecho', 'espalda', 'hombros'],
        seedNames: ['Peso muerto', 'Press banca', 'Dominadas', 'Hip thrust', 'Press militar'],
      },
      {
        weekday: 5,
        title: 'Full C',
        subtitle: 'Pierna + empuje cerrado',
        intent: 'full',
        focusGroups: ['piernas', 'pecho', 'espalda', 'bíceps', 'core'],
        seedNames: ['Sentadilla', 'Press francés', 'Remo con barra', 'Curl de bíceps', 'Plancha'],
      },
    ],
  },
  {
    id: 'upper_lower_hypertrophy',
    label: 'Torso / pierna hipertrofia',
    description: '4 días · intermedio · 2× torso y 2× pierna · RIR 1–2 en compuestos.',
    goalHint: ['hipertrofia'],
    days: [
      {
        weekday: 1,
        title: 'Torso A',
        subtitle: 'Pecho, espalda, hombros, brazos',
        intent: 'upper',
        focusGroups: ['pecho', 'espalda', 'hombros', 'bíceps', 'tríceps'],
        seedNames: ['Press banca', 'Remo con barra', 'Press militar', 'Curl de bíceps', 'Press francés'],
      },
      {
        weekday: 2,
        title: 'Pierna A',
        subtitle: 'Cuádriceps, bisagra, glúteos',
        intent: 'legs',
        focusGroups: ['piernas', 'glúteos', 'core'],
        seedNames: ['Sentadilla', 'Peso muerto', 'Hip thrust', 'Plancha'],
      },
      {
        weekday: 4,
        title: 'Torso B',
        subtitle: 'Variación empuje/jalón',
        intent: 'upper',
        focusGroups: ['pecho', 'espalda', 'bíceps', 'tríceps'],
        seedNames: ['Press banca', 'Dominadas', 'Remo con barra', 'Curl de bíceps', 'Press francés'],
      },
      {
        weekday: 5,
        title: 'Pierna B',
        subtitle: 'Pierna + glúteo',
        intent: 'legs',
        focusGroups: ['piernas', 'glúteos', 'core'],
        seedNames: ['Sentadilla', 'Hip thrust', 'Peso muerto', 'Plancha'],
      },
    ],
  },
  {
    id: 'ppl_hypertrophy',
    label: 'Empuje / jalón / pierna ×2',
    description: '6 días · alto volumen repartido · intermedio–avanzado.',
    goalHint: ['hipertrofia'],
    days: [
      {
        weekday: 1,
        title: 'Empuje',
        subtitle: 'Pecho, hombros, tríceps',
        intent: 'push',
        focusGroups: ['pecho', 'hombros', 'tríceps'],
        seedNames: ['Press banca', 'Press militar', 'Press francés'],
      },
      {
        weekday: 2,
        title: 'Jalón',
        subtitle: 'Espalda y bíceps',
        intent: 'pull',
        focusGroups: ['espalda', 'bíceps'],
        seedNames: ['Dominadas', 'Remo con barra', 'Curl de bíceps'],
      },
      {
        weekday: 3,
        title: 'Pierna',
        subtitle: 'Piernas, glúteos, core',
        intent: 'legs',
        focusGroups: ['piernas', 'glúteos', 'core'],
        seedNames: ['Sentadilla', 'Peso muerto', 'Hip thrust', 'Plancha'],
      },
      {
        weekday: 4,
        title: 'Empuje B',
        subtitle: 'Segundo estímulo empuje',
        intent: 'push',
        focusGroups: ['pecho', 'hombros', 'tríceps'],
        seedNames: ['Press banca', 'Press militar', 'Press francés'],
      },
      {
        weekday: 5,
        title: 'Jalón B',
        subtitle: 'Segundo estímulo jalón',
        intent: 'pull',
        focusGroups: ['espalda', 'bíceps'],
        seedNames: ['Remo con barra', 'Dominadas', 'Curl de bíceps'],
      },
      {
        weekday: 6,
        title: 'Pierna B',
        subtitle: 'Segundo estímulo pierna',
        intent: 'legs',
        focusGroups: ['piernas', 'glúteos'],
        seedNames: ['Sentadilla', 'Hip thrust', 'Peso muerto'],
      },
    ],
  },
  {
    id: 'strength_3day',
    label: 'Fuerza básica 3 días',
    description: '3 full body · 4–6 reps en básicos · descansos largos en compuestos.',
    goalHint: ['fuerza'],
    days: [
      {
        weekday: 1,
        title: 'Fuerza A',
        subtitle: 'Sentadilla, press, remo',
        intent: 'full',
        focusGroups: ['piernas', 'pecho', 'espalda'],
        seedNames: ['Sentadilla', 'Press banca', 'Remo con barra'],
      },
      {
        weekday: 3,
        title: 'Fuerza B',
        subtitle: 'Peso muerto, militar, dominadas',
        intent: 'full',
        focusGroups: ['piernas', 'hombros', 'espalda'],
        seedNames: ['Peso muerto', 'Press militar', 'Dominadas'],
      },
      {
        weekday: 5,
        title: 'Fuerza C',
        subtitle: 'Variantes pierna y empuje',
        intent: 'full',
        focusGroups: ['piernas', 'pecho', 'glúteos'],
        seedNames: ['Sentadilla', 'Press banca', 'Hip thrust'],
      },
    ],
  },
  {
    id: 'health_acsm',
    label: 'Salud ACSM — mínimo efectivo',
    description: '2–3 días · 1–2 series × 8–12 · todos los grupos mayores.',
    goalHint: ['salud'],
    days: [
      {
        weekday: 2,
        title: 'Salud A',
        subtitle: '8 movimientos multiarticulares',
        intent: 'full',
        focusGroups: ['piernas', 'espalda', 'pecho', 'hombros', 'core', 'bíceps', 'tríceps'],
        seedNames: ['Sentadilla', 'Remo con barra', 'Press banca', 'Press militar', 'Peso muerto', 'Plancha', 'Curl de bíceps', 'Press francés'],
      },
      {
        weekday: 5,
        title: 'Salud B',
        subtitle: 'Misma estructura, carga ligera',
        intent: 'full',
        focusGroups: ['piernas', 'espalda', 'pecho', 'glúteos', 'core'],
        seedNames: ['Sentadilla', 'Dominadas', 'Press banca', 'Hip thrust', 'Plancha'],
      },
    ],
  },
  {
    id: 'fat_loss_upper_lower',
    label: 'Definición — upper/lower moderado',
    description: '4 días · ~70–85 % volumen hipertrofia · RIR 1–2 · compuestos primero.',
    goalHint: ['perdida_grasa'],
    days: [
      {
        weekday: 1,
        title: 'Upper déficit',
        subtitle: 'Menos accesorio que hipertrofia',
        intent: 'upper',
        focusGroups: ['pecho', 'espalda', 'hombros', 'tríceps'],
        seedNames: ['Press banca', 'Remo con barra', 'Press militar', 'Press francés'],
      },
      {
        weekday: 2,
        title: 'Lower déficit',
        subtitle: 'Pierna + glúteo',
        intent: 'legs',
        focusGroups: ['piernas', 'glúteos', 'core'],
        seedNames: ['Sentadilla', 'Hip thrust', 'Plancha'],
      },
      {
        weekday: 4,
        title: 'Upper B',
        subtitle: 'Jalón + empuje',
        intent: 'upper',
        focusGroups: ['espalda', 'pecho', 'bíceps'],
        seedNames: ['Dominadas', 'Press banca', 'Curl de bíceps'],
      },
      {
        weekday: 5,
        title: 'Lower B',
        subtitle: 'Bisagra + pierna',
        intent: 'legs',
        focusGroups: ['piernas', 'glúteos'],
        seedNames: ['Peso muerto', 'Sentadilla', 'Hip thrust'],
      },
    ],
  },
]

export const GOAL_LABEL: Record<TrainingGoal, string> = {
  hipertrofia: 'Hipertrofia',
  fuerza: 'Fuerza',
  perdida_grasa: 'Pérdida de grasa',
  salud: 'Salud general',
}

export const EXPERIENCE_LABEL: Record<ExperienceLevel, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
}

export function templateById(id: RoutineTemplateId): RoutineTemplate {
  return ROUTINE_TEMPLATES.find((t) => t.id === id) ?? ROUTINE_TEMPLATES[0]!
}

const LEGACY_TEMPLATE: Record<string, RoutineTemplateId> = {
  hipertrofia: 'full_body_hypertrophy',
  fuerza: 'strength_3day',
  perdida_grasa: 'fat_loss_upper_lower',
  salud: 'health_acsm',
}

export function normalizeTemplateId(id: string | undefined, goal: TrainingGoal): RoutineTemplateId {
  if (!id) return suggestTemplateId({ goal, experience: 'beginner', daysPerWeek: 3 })
  if (ROUTINE_TEMPLATES.some((t) => t.id === id)) return id as RoutineTemplateId
  return LEGACY_TEMPLATE[id] ?? suggestTemplateId({ goal, experience: 'beginner', daysPerWeek: 3 })
}

export function suggestTemplateId(
  profile: Pick<UserProfile, 'goal' | 'experience' | 'daysPerWeek' | 'equipment'>,
): RoutineTemplateId {
  const days = profile.daysPerWeek ?? 3
  const exp = profile.experience ?? 'beginner'
  if (isTravelBodyweightMode(profile as UserProfile)) return 'health_acsm'
  if (profile.goal === 'salud') return 'health_acsm'
  if (profile.goal === 'fuerza') return 'strength_3day'
  if (profile.goal === 'perdida_grasa') return 'fat_loss_upper_lower'
  if (exp === 'beginner' && days >= 5) return 'upper_lower_hypertrophy'
  if (days >= 5 && exp !== 'beginner') return 'ppl_hypertrophy'
  if (days === 4) return 'upper_lower_hypertrophy'
  if (days <= 3) return 'full_body_hypertrophy'
  return 'upper_lower_hypertrophy'
}

export function routineTemplatesForProfile(
  profile?: Pick<UserProfile, 'goal' | 'experience' | 'daysPerWeek' | 'equipment'>,
): RoutineTemplate[] {
  const goal = profile?.goal
  const exp = profile?.experience ?? 'beginner'
  return ROUTINE_TEMPLATES.filter((tpl) => {
    if (goal && !tpl.goalHint.includes(goal)) return false
    if (tpl.id === 'ppl_hypertrophy' && exp === 'beginner') return false
    if (isTravelBodyweightMode(profile as UserProfile | undefined) && tpl.id === 'ppl_hypertrophy') return false
    return true
  })
}

export function defaultRoutinePrefs(profile: Pick<UserProfile, 'goal' | 'experience' | 'daysPerWeek'>): RoutinePrefs {
  const templateId = suggestTemplateId(profile)
  const days = templateById(templateId).days.map((d) => d.weekday)
  return { templateId, activeWeekdays: [...new Set(days)] }
}

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

export function pickExercisesForDay(day: RoutineDayPlan, catalog: Exercise[], profile?: UserProfile): Exercise[] {
  const avoidGroups = new Set(profile?.avoidMuscleGroups ?? [])
  const filtered = filterCatalogForProfile(catalog, profile)
  const picked: Exercise[] = []
  const used = new Set<string>()

  const tryPick = (ex: Exercise | undefined) => {
    if (!ex || used.has(ex.id) || avoidGroups.has(ex.muscleGroup)) return
    let candidate = ex
    if (!filtered.some((f) => f.id === ex.id)) {
      candidate = substituteExercise(ex, catalog, profile) ?? ex
      if (!filtered.some((f) => f.id === candidate.id)) return
    }
    picked.push(candidate)
    used.add(candidate.id)
  }

  for (const seed of day.seedNames) {
    const n = normalizeName(seed)
    const match =
      catalog.find((e) => normalizeName(e.name) === n) ??
      catalog.find((e) => normalizeName(e.name).includes(n) || n.includes(normalizeName(e.name)))
    tryPick(match)
  }

  for (const group of day.focusGroups) {
    if (avoidGroups.has(group)) continue
    if (picked.some((e) => e.muscleGroup === group)) continue
    const fallback = filtered.find((e) => e.muscleGroup === group && !used.has(e.id))
    tryPick(fallback)
  }

  return picked.slice(0, 7)
}

export function isoDateForWeekday(weekday: number, now = new Date()): string {
  const start = startOfWeek(now, { weekStartsOn: 1 })
  const target = addDays(start, weekday - 1)
  const y = target.getFullYear()
  const m = String(target.getMonth() + 1).padStart(2, '0')
  const d = String(target.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function weekdayLabel(weekday: number): string {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 })
  const target = addDays(start, weekday - 1)
  return format(target, 'EEE', { locale: es })
}

export function activeDaysForPrefs(prefs: RoutinePrefs): RoutineDayPlan[] {
  const tpl = templateById(prefs.templateId)
  const set = new Set(prefs.activeWeekdays)
  return tpl.days.filter((d) => set.has(d.weekday))
}

export function todayRoutineDay(prefs: RoutinePrefs | undefined, now = new Date()): RoutineDayPlan | undefined {
  if (!prefs) return undefined
  const wd = getISODay(now)
  return activeDaysForPrefs(prefs).find((d) => d.weekday === wd)
}

export function defaultSetsForGoal(goal: TrainingGoal): { reps: number; kg: number; setCount: number } {
  switch (goal) {
    case 'fuerza':
      return { reps: 5, kg: 0, setCount: 4 }
    case 'perdida_grasa':
      return { reps: 10, kg: 0, setCount: 3 }
    case 'salud':
      return { reps: 10, kg: 0, setCount: 2 }
    default:
      return { reps: 10, kg: 0, setCount: 3 }
  }
}

export function rirCopyForProfile(profile?: UserProfile): string {
  const exp = profile?.experience ?? 'beginner'
  if (profile?.goal === 'salud') return 'Deja 3–4 repeticiones en reserva (RIR 3–4).'
  if (exp === 'beginner') return 'RIR 2–3: deja 2–3 reps antes del fallo mientras aprendes la técnica.'
  if (profile?.goal === 'fuerza') return 'Última serie cercana a RIR 1–2 en básicos; no falles todas las series.'
  return 'Compuestos a RIR 1–2; accesorios a RIR 2–3.'
}