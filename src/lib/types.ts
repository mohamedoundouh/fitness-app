/** Categoría de ejercicio en catálogo (por defecto fuerza). */
export type ExerciseCategory = 'strength' | 'cardio' | 'mobility'

export interface Exercise {
  id: string
  name: string
  muscleGroup: string
  category?: ExerciseCategory
}

export interface WorkoutSet {
  id: string
  reps: number
  kg: number
}

export interface SessionExercise {
  id: string
  exerciseId: string
  sets: WorkoutSet[]
  category?: ExerciseCategory
  /** Duración en minutos para entradas de movilidad sin series. */
  durationMinutes?: number
}

export type SessionBlockKind = 'cardio' | 'mobility'

export interface CardioBlock {
  id: string
  kind: 'cardio'
  durationMinutes: number
  distanceKm?: number
  avgHeartRateBpm?: number
  maxHeartRateBpm?: number
  label?: string
}

export interface MobilityBlock {
  id: string
  kind: 'mobility'
  durationMinutes: number
  label?: string
}

export type SessionBlock = CardioBlock | MobilityBlock

/** Plantillas rápidas de sesión (Fuerza / HIIT / Movilidad). */
export type QuickSessionTemplateId = 'fuerza' | 'hiit' | 'movilidad'

export interface GymSession {
  id: string
  date: string
  exercises: SessionExercise[]
  /** Bloques de cardio o movilidad fuera del catálogo de series. */
  blocks?: SessionBlock[]
  /** Plantilla aplicada al crear la sesión (referencia). */
  quickTemplateId?: QuickSessionTemplateId
  /** Esfuerzo percibido de la sesión (RPE 1–10). Opcional, 1 tap. */
  rpe?: number
}

export type Scale5 = 1 | 2 | 3 | 4 | 5

export type ActivityLevel = 'sedentary' | 'light' | 'active' | 'very_active'

export interface BodyMeasures {
  waistCm?: number
  chestCm?: number
  hipsCm?: number
  neckCm?: number
  thighCm?: number
}

export interface DailyHabits {
  breathingMinutes?: number
  meditationMinutes?: number
  customDone?: boolean
}

export interface DailyCheckIn {
  id: string
  date: string
  mood?: Scale5
  sleepHours?: number
  /** Horas en cama (para eficiencia de sueño vs sleepHours). */
  sleepInBedHours?: number
  sleepQuality?: Scale5
  steps?: number
  activityLevel?: ActivityLevel
  waterMl?: number
  energy?: Scale5
  stress?: Scale5
  /** FC en reposo opcional del día (lpm). */
  restingHeartRateBpm?: number
  /** HRV diario opcional (ms). */
  hrvMs?: number
  measures?: BodyMeasures
  soreGroups?: string[]
  restDay?: boolean
  habits?: DailyHabits
}

export type MetabolicSex = 'male' | 'female'

export interface HealthProfile {
  heightCm: number
  baselineBodyFat?: number
  /** Para TMB (Mifflin–St Jeor). */
  birthYear?: number
  sex?: MetabolicSex
}

/** Objetivo principal (mapeo producto ↔ spec: hipertrofia→hypertrophy, salud→general_health). */
export type TrainingGoal = 'hipertrofia' | 'fuerza' | 'perdida_grasa' | 'salud'

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced'

export type EquipmentTag = 'full_gym' | 'dumbbells_bench' | 'barbell_rack' | 'cables' | 'bodyweight_only'

export type AvoidPattern = 'squat' | 'hinge' | 'horizontal_press' | 'vertical_press' | 'vertical_pull' | 'overhead'

export type PreferredSplit = 'auto' | 'full_body' | 'upper_lower' | 'ppl' | 'custom'

export interface UserProfile {
  displayName: string
  goal: TrainingGoal
  experience?: ExperienceLevel
  daysPerWeek?: number
  equipment?: EquipmentTag[]
  avoidPatterns?: AvoidPattern[]
  avoidMuscleGroups?: string[]
  preferredSplit?: PreferredSplit
  /** Karvonen: frecuencia en reposo (lpm). */
  restingHeartRateBpm?: number
  /** Karvonen: frecuencia máxima estimada o medida (lpm). */
  maxHeartRateBpm?: number
  /** Etiqueta del hábito personalizado en check-in diario. */
  customHabitLabel?: string
  onboardingComplete: boolean
  pinSalt?: string
  pinHash?: string
  /** Interfaz simplificada vs bloques avanzados (RPE slider, Navy, suplementos…). */
  uiMode?: 'simple' | 'expert'
  /** Tema claro / oscuro / seguir el sistema. Solo se persiste al elegirlo. */
  themePreference?: 'light' | 'dark' | 'system'
  createdAt: string
}

/** Plantillas §4 investigación (6 rutinas). */
export type RoutineTemplateId =
  | 'full_body_hypertrophy'
  | 'upper_lower_hypertrophy'
  | 'ppl_hypertrophy'
  | 'strength_3day'
  | 'health_acsm'
  | 'fat_loss_upper_lower'

export interface RoutinePrefs {
  templateId: RoutineTemplateId
  /** Días activos 1=lun … 7=dom (ISO). */
  activeWeekdays: number[]
}

export interface QuickMeal {
  id: string
  name: string
  calories: number
  protein?: number
  carbs?: number
  fat?: number
  /** Comida registrada desde el catálogo orientativo. */
  approximate?: boolean
}

export type SupplementKind = 'vitamin' | 'mineral' | 'protein' | 'creatine' | 'omega3' | 'other'

export type SupplementSchedule = 'morning' | 'midday' | 'evening' | 'workout' | 'bedtime'

export interface Supplement {
  id: string
  name: string
  kind: SupplementKind
  dose: string
  schedule: SupplementSchedule
}

export interface SupplementDayLog {
  date: string
  takenSupplementIds: string[]
}

export interface HealthLog {
  id: string
  date: string
  weightKg?: number
  bodyFat?: number
  calories?: number
  protein?: number
  carbs?: number
  fat?: number
  restingHeartRateBpm?: number
  hrvMs?: number
  /** Comidas rápidas del día; se suman a los macros del registro en Nutrición. */
  quickMeals?: QuickMeal[]
}

export interface AppData {
  muscleGroups: string[]
  exercises: Exercise[]
  sessions: GymSession[]
  profile: HealthProfile
  userProfile?: UserProfile
  routinePrefs?: RoutinePrefs
  healthLogs: HealthLog[]
  checkIns: DailyCheckIn[]
  supplements?: Supplement[]
  supplementDayLogs?: SupplementDayLog[]
}