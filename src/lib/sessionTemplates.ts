import type {
  Exercise,
  QuickSessionTemplateId,
  SessionBlock,
  SessionExercise,
  WorkoutSet,
} from './types'

export interface QuickTemplateMeta {
  id: QuickSessionTemplateId
  label: string
  description: string
}

export const QUICK_SESSION_TEMPLATES: QuickTemplateMeta[] = [
  {
    id: 'fuerza',
    label: 'Fuerza',
    description: 'Compuestos básicos: sentadilla, banca y peso muerto.',
  },
  {
    id: 'hiit',
    label: 'HIIT',
    description: 'Bloque cardio + circuito corto de fuerza.',
  },
  {
    id: 'movilidad',
    label: 'Movilidad',
    description: 'Bloques de movilidad y core sin cargas pesadas.',
  },
]

type TemplateExerciseSpec = {
  nameMatch: string
  category?: SessionExercise['category']
  sets: Omit<WorkoutSet, 'id'>[]
  durationMinutes?: number
}

type TemplateSpec = {
  exercises: TemplateExerciseSpec[]
  blocks: Omit<SessionBlock, 'id'>[]
}

const SPECS: Record<QuickSessionTemplateId, TemplateSpec> = {
  fuerza: {
    exercises: [
      { nameMatch: 'sentadilla', sets: [{ reps: 5, kg: 0 }, { reps: 5, kg: 0 }, { reps: 5, kg: 0 }] },
      { nameMatch: 'press banca', sets: [{ reps: 5, kg: 0 }, { reps: 5, kg: 0 }, { reps: 5, kg: 0 }] },
      { nameMatch: 'peso muerto', sets: [{ reps: 5, kg: 0 }, { reps: 5, kg: 0 }, { reps: 5, kg: 0 }] },
    ],
    blocks: [],
  },
  hiit: {
    exercises: [
      {
        nameMatch: 'sentadilla',
        sets: [
          { reps: 12, kg: 0 },
          { reps: 12, kg: 0 },
          { reps: 12, kg: 0 },
        ],
      },
      {
        nameMatch: 'press banca',
        sets: [
          { reps: 10, kg: 0 },
          { reps: 10, kg: 0 },
        ],
      },
    ],
    blocks: [
      {
        kind: 'cardio',
        durationMinutes: 15,
        label: 'HIIT cardio',
      },
    ],
  },
  movilidad: {
    exercises: [
      {
        nameMatch: 'plancha',
        category: 'mobility',
        durationMinutes: 5,
        sets: [{ reps: 1, kg: 0 }],
      },
    ],
    blocks: [
      { kind: 'mobility', durationMinutes: 10, label: 'Movilidad cadera y hombro' },
      { kind: 'mobility', durationMinutes: 8, label: 'Estiramientos dinámicos' },
    ],
  },
}

function findExerciseByName(exercises: Exercise[], needle: string): Exercise | undefined {
  const n = needle.toLowerCase()
  return exercises.find((e) => e.name.toLowerCase().includes(n))
}

export function buildQuickSessionPrefill(
  templateId: QuickSessionTemplateId,
  catalog: Exercise[],
  newId: () => string,
): { exercises: SessionExercise[]; blocks: SessionBlock[]; templateId: QuickSessionTemplateId } {
  const spec = SPECS[templateId]
  const sessionExercises: SessionExercise[] = []
  for (const row of spec.exercises) {
    const ex = findExerciseByName(catalog, row.nameMatch)
    if (!ex) continue
    sessionExercises.push({
      id: newId(),
      exerciseId: ex.id,
      category: row.category ?? ex.category,
      durationMinutes: row.durationMinutes,
      sets: row.sets.map((s) => ({ ...s, id: newId() })),
    })
  }
  const blocks: SessionBlock[] = spec.blocks.map((b) => ({
    ...b,
    id: newId(),
  })) as SessionBlock[]
  return { exercises: sessionExercises, blocks, templateId }
}