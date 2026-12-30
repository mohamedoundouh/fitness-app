import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import { createDefaultData } from './defaults'
import { normalizeAppData } from './migrate'
import type { AppData } from './types'

interface FitnessDB extends DBSchema {
  kv: {
    key: 'app'
    value: AppData
  }
}

const DB_NAME = 'fitness-mo'
/** v4: perfil local de usuario (userProfile) y preferencias de rutina en el blob `kv`. */
const DB_VERSION = 4

let dbPromise: Promise<IDBPDatabase<FitnessDB>> | null = null

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<FitnessDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv')
        }
        void oldVersion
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
  const normalized = normalizeAppData(stored)
  const needsWrite = JSON.stringify(normalized) !== JSON.stringify(stored)
  if (needsWrite) {
    await db.put('kv', normalized, 'app')
  }
  return normalized
}

export async function saveAppData(data: AppData): Promise<void> {
  const db = await getDb()
  await db.put('kv', normalizeAppData(data), 'app')
}

export function newId(): string {
  return crypto.randomUUID()
}
