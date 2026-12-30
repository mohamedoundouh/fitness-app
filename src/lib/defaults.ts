import type { AppData, Exercise } from './types'

export const DEFAULT_MUSCLE_GROUPS = [
  'espalda',
  'bíceps',
  'tríceps',
  'pecho',
  'piernas',
  'hombros',
  'core',
  'glúteos',
  'otros',
] as const

const seedExercises: Omit<Exercise, 'id'>[] = [
  { name: 'Dominadas', muscleGroup: 'espalda' },
  { name: 'Remo con barra', muscleGroup: 'espalda' },
  { name: 'Curl de bíceps', muscleGroup: 'bíceps' },
  { name: 'Press francés', muscleGroup: 'tríceps' },
  { name: 'Press banca', muscleGroup: 'pecho' },
  { name: 'Sentadilla', muscleGroup: 'piernas' },
  { name: 'Peso muerto', muscleGroup: 'piernas' },
  { name: 'Press militar', muscleGroup: 'hombros' },
  { name: 'Plancha', muscleGroup: 'core' },
  { name: 'Hip thrust', muscleGroup: 'glúteos' },
]

let seedCounter = 0
function seedId() {
  seedCounter += 1
  return `seed-ex-${seedCounter}`
}

export function createDefaultData(): AppData {
  return {
    muscleGroups: [...DEFAULT_MUSCLE_GROUPS],
    exercises: seedExercises.map((e) => ({ ...e, id: seedId() })),
    sessions: [],
    profile: { heightCm: 175 },
    healthLogs: [],
    checkIns: [],
  }
}