import { normalizeAppData } from './migrate'
import type { AppData } from './types'

export const BACKUP_SCHEMA_VERSION = 4 as const

export interface FitnessBackup {
  schemaVersion: typeof BACKUP_SCHEMA_VERSION
  exportedAt: string
  app: AppData
  /** SHA-256 hex del JSON canónico de `app` (sin checksum). */
  checksum?: string
}

export interface BackupPreview {
  schemaVersion: number
  exportedAt?: string
  sessions: number
  healthLogs: number
  checkIns: number
  exercises: number
  hasUserProfile: boolean
  hasRoutinePrefs: boolean
}

function canonicalAppJson(app: AppData): string {
  return JSON.stringify(normalizeAppData(app))
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function parseSchemaVersion(raw: unknown): 2 | 3 | 4 | undefined {
  if (raw === 2 || raw === 3 || raw === 4) return raw
  if (typeof raw === 'string' && /^\d+$/.test(raw.trim())) {
    const n = Number(raw)
    if (n === 2 || n === 3 || n === 4) return n
  }
  return undefined
}

function backupIncludesProfile(app: AppData): boolean {
  return Boolean(app.userProfile?.displayName?.trim() && app.userProfile.onboardingComplete)
}

export async function buildBackup(data: AppData): Promise<FitnessBackup> {
  const app = normalizeAppData(data)
  const checksum = await sha256Hex(canonicalAppJson(app))
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    app,
    checksum,
  }
}

export function backupFilename(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `fitness-backup-${y}-${m}-${d}.json`
}

export async function parseBackupJson(
  raw: string,
): Promise<{ ok: true; backup: FitnessBackup; preview: BackupPreview } | { ok: false; error: string }> {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, error: 'El archivo no es JSON válido.' }
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Formato de copia no reconocido.' }
  }
  const obj = parsed as Record<string, unknown>
  const version = parseSchemaVersion(obj.schemaVersion)
  if (version == null) {
    return { ok: false, error: 'Versión de copia no compatible (se espera 2, 3 o 4).' }
  }
  if (!obj.app || typeof obj.app !== 'object') {
    return { ok: false, error: 'Falta el bloque de datos de la app.' }
  }
  const app = normalizeAppData(obj.app as AppData)
  const expectedChecksum = typeof obj.checksum === 'string' ? obj.checksum.trim().toLowerCase() : undefined
  if (expectedChecksum) {
    const actual = await sha256Hex(canonicalAppJson(app))
    if (actual !== expectedChecksum) {
      return {
        ok: false,
        error: 'La copia no superó la verificación (checksum incorrecto). El archivo puede estar corrupto o editado.',
      }
    }
  }
  const preview: BackupPreview = {
    schemaVersion: version,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : undefined,
    sessions: app.sessions.length,
    healthLogs: app.healthLogs.length,
    checkIns: app.checkIns.length,
    exercises: app.exercises.length,
    hasUserProfile: backupIncludesProfile(app),
    hasRoutinePrefs: app.routinePrefs != null,
  }
  const backup: FitnessBackup = {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    app,
    checksum: expectedChecksum ?? (await sha256Hex(canonicalAppJson(app))),
  }
  return { ok: true, backup, preview }
}

/** Fusiona perfil/rutinas del dispositivo si el backup no los trae. */
export function mergeImportedApp(imported: AppData, current: AppData, keepLocalProfile: boolean): AppData {
  if (!keepLocalProfile) return imported
  const next = { ...imported }
  if (!backupIncludesProfile(imported) && backupIncludesProfile(current)) {
    next.userProfile = current.userProfile
  }
  if (next.routinePrefs == null && current.routinePrefs != null) {
    next.routinePrefs = current.routinePrefs
  }
  return normalizeAppData(next)
}

export async function downloadBackup(data: AppData): Promise<void> {
  const backup = await buildBackup(data)
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = backupFilename()
  a.click()
  URL.revokeObjectURL(url)
}