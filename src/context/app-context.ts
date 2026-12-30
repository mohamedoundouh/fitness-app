import { createContext } from 'react'
import type { FlashTone } from '../components/FlashMessage'
import type { RoutineDayPlan } from '../lib/routineEngine'
import type {
  AppData,
  DailyCheckIn,
  Exercise,
  HealthLog,
  HealthProfile,
  QuickMeal,
  Supplement,
  QuickSessionTemplateId,
  RoutinePrefs,
  SessionBlock,
  UserProfile,
  WorkoutSet,
} from '../lib/types'

export interface FlashState {
  message: string
  tone: FlashTone
  undoLabel?: string
  onUndo?: () => void
}

export interface AppContextValue {
  data: AppData | null
  ready: boolean
  loadError: string | null
  retryLoad: () => void
  flash: FlashState | null
  showFlash: (message: string, tone?: FlashTone) => void
  showFlashUndo: (message: string, onUndo: () => void) => void
  clearFlash: () => void
  updateProfile: (patch: Partial<HealthProfile>) => void
  addMuscleGroup: (name: string) => void
  upsertExercise: (exercise: Omit<Exercise, 'id'> & { id?: string }) => void
  deleteExercise: (id: string) => void
  addSession: (date: string) => string
  deleteSession: (id: string) => void
  addExerciseToSession: (sessionId: string, exerciseId: string) => void
  removeSessionExercise: (sessionId: string, sessionExerciseId: string) => void
  addSet: (sessionId: string, sessionExerciseId: string, reps: number, kg: number) => void
  updateSet: (
    sessionId: string,
    sessionExerciseId: string,
    setId: string,
    patch: Partial<Pick<WorkoutSet, 'reps' | 'kg'>>,
  ) => void
  deleteSet: (sessionId: string, sessionExerciseId: string, setId: string) => void
  restoreSet: (
    sessionId: string,
    sessionExerciseId: string,
    set: WorkoutSet,
    index: number,
  ) => void
  upsertHealthLog: (log: Omit<HealthLog, 'id'> & { id?: string }) => void
  deleteHealthLog: (id: string) => void
  patchCheckIn: (date: string, patch: Partial<Omit<DailyCheckIn, 'id' | 'date'>>) => void
  deleteCheckIn: (id: string) => void
  updateSessionRpe: (sessionId: string, rpe: number | undefined) => void
  addSessionBlock: (
    sessionId: string,
    block: Omit<SessionBlock, 'id'>,
  ) => void
  updateSessionBlock: (
    sessionId: string,
    blockId: string,
    patch: Partial<SessionBlock>,
  ) => void
  removeSessionBlock: (sessionId: string, blockId: string) => void
  applyQuickSessionTemplate: (sessionId: string, templateId: QuickSessionTemplateId) => void
  updateUserProfile: (patch: Partial<UserProfile>) => void
  completeOnboarding: (payload: {
    displayName: string
    goal: UserProfile['goal']
    experience: UserProfile['experience']
    daysPerWeek: number
    avoidPatterns?: UserProfile['avoidPatterns']
    pinSalt?: string
    pinHash?: string
  }) => void
  updateRoutinePrefs: (prefs: RoutinePrefs) => void
  startRoutineDay: (date: string, day: RoutineDayPlan) => string
  replaceAppData: (next: AppData) => void
  addQuickMeal: (
    date: string,
    meal: Omit<QuickMeal, 'id'> & { id?: string },
  ) => void
  removeQuickMeal: (date: string, mealId: string) => void
  upsertSupplement: (supplement: Omit<Supplement, 'id'> & { id?: string }) => void
  deleteSupplement: (id: string) => void
  toggleSupplementTaken: (date: string, supplementId: string) => void
}

export const AppContext = createContext<AppContextValue | null>(null)
