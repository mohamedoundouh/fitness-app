import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { createDefaultData } from './defaults'
import type { AppData } from './types'

interface FitnessDB extends DBSchema {
  kv: {
    key: 'app'
    value: AppData
  }
}

const DB_NAME = 'fitness-mo'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<FitnessDB>> | null = null

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<FitnessDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv')
        }
      },
    })
  }
  return dbPromise
}

export async function loadAppData(): Promise<AppData> {
  const db = await getDb()
  const stored = await db.get('kv', 'app')
  if (!stored) {
    const defaults = createDefaultData()
    await db.put('kv', defaults, 'app')
    return defaults
  }
  return {
    ...createDefaultData(),
    ...stored,
    muscleGroups: stored.muscleGroups?.length ? stored.muscleGroups : createDefaultData().muscleGroups,
    exercises: stored.exercises?.length ? stored.exercises : createDefaultData().exercises,
  }
}

export async function saveAppData(data: AppData): Promise<void> {
  const db = await getDb()
  await db.put('kv', data, 'app')
}

export function newId(): string {
  return crypto.randomUUID()
}