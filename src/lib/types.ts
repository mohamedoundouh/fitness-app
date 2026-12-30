export interface Exercise {
  id: string
  name: string
  muscleGroup: string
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
}

export interface GymSession {
  id: string
  date: string
  exercises: SessionExercise[]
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

export interface DailyCheckIn {
  id: string
  date: string
  mood?: Scale5
  sleepHours?: number
  sleepQuality?: Scale5
  steps?: number
  activityLevel?: ActivityLevel
  waterMl?: number
  energy?: Scale5
  stress?: Scale5
  measures?: BodyMeasures
  soreGroups?: string[]
  restDay?: boolean
}

export interface HealthProfile {
  heightCm: number
  baselineBodyFat?: number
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
  onboardingComplete: boolean
  pinSalt?: string
  pinHash?: string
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

export interface HealthLog {
  id: string
  date: string
  weightKg?: number
  bodyFat?: number
  calories?: number
  protein?: number
  carbs?: number
  fat?: number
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
}