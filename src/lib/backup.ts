import { normalizeAppData } from './migrate'
import type { AppData } from './types'

export const BACKUP_SCHEMA_VERSION = 4 as const

export interface FitnessBackup {
  schemaVersion: typeof BACKUP_SCHEMA_VERSION
  exportedAt: string
  app: AppData
}

export interface BackupPreview {
  schemaVersion: number
  exportedAt?: string
  sessions: number
  healthLogs: number
  checkIns: number
  exercises: number
}

export function buildBackup(data: AppData): FitnessBackup {
  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    app: normalizeAppData(data),
  }
}

export function backupFilename(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `fitness-backup-${y}-${m}-${d}.json`
}

export function parseBackupJson(raw: string): { ok: true; backup: FitnessBackup; preview: BackupPreview } | { ok: false; error: string } {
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
  const version = obj.schemaVersion
  if (version !== 2 && version !== 3 && version !== 4) {
    return { ok: false, error: 'Versión de copia no compatible (se espera 2, 3 o 4).' }
  }
  if (!obj.app || typeof obj.app !== 'object') {
    return { ok: false, error: 'Falta el bloque de datos de la app.' }
  }
  const app = normalizeAppData(obj.app as AppData)
  const preview: BackupPreview = {
    schemaVersion: Number(version),
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : undefined,
    sessions: app.sessions.length,
    healthLogs: app.healthLogs.length,
    checkIns: app.checkIns.length,
    exercises: app.exercises.length,
  }
  const backup: FitnessBackup = {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : new Date().toISOString(),
    app,
  }
  return { ok: true, backup, preview }
}

export function downloadBackup(data: AppData): void {
  const backup = buildBackup(data)
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = backupFilename()
  a.click()
  URL.revokeObjectURL(url)
}