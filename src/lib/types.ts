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
}