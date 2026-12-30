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
  healthLogs: HealthLog[]
  checkIns: DailyCheckIn[]
}