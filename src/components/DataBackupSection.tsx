import { useRef, useState } from 'react'
import { useApp } from '../context/useApp'
import {
  BACKUP_SCHEMA_VERSION,
  downloadBackup,
  mergeImportedApp,
  parseBackupJson,
  type BackupPreview,
} from '../lib/backup'
import { Button, Card, Sheet } from './ui'

function currentHasProfile(data: { userProfile?: { onboardingComplete?: boolean; displayName?: string } }): boolean {
  return Boolean(data.userProfile?.onboardingComplete && data.userProfile.displayName?.trim())
}

function defaultKeepProfile(preview: BackupPreview, localHasProfile: boolean): boolean {
  if (!localHasProfile) return false
  return !preview.hasUserProfile || !preview.hasRoutinePrefs
}

function buildImportMessage(preview: BackupPreview, keepProfile: boolean, localHasProfile: boolean): string {
  const lines = [
    'Se sustituirán los datos de gimnasio, salud y check-ins de este dispositivo:',
    `· ${preview.sessions} sesiones`,
    `· ${preview.healthLogs} registros de salud`,
    `· ${preview.checkIns} check-ins`,
    `· ${preview.exercises} ejercicios`,
    '',
    `Versión del archivo: ${preview.schemaVersion}`,
    preview.hasUserProfile
      ? '· Incluye perfil de usuario'
      : '· No incluye perfil de usuario (copia antigua o incompleta)',
    preview.hasRoutinePrefs
      ? '· Incluye preferencias de rutina'
      : '· No incluye preferencias de rutina',
  ]
  if (localHasProfile && (!preview.hasUserProfile || !preview.hasRoutinePrefs)) {
    lines.push(
      '',
      keepProfile
        ? 'Se conservarán tu perfil, PIN y rutinas actuales del dispositivo.'
        : 'Perderás el perfil, el onboarding y las rutinas actuales de este dispositivo.',
    )
  } else if (!preview.hasUserProfile || !preview.hasRoutinePrefs) {
    lines.push('', 'Tras importar puede que tengas que completar el onboarding de nuevo.')
  }
  return lines.join('\n')
}

export function DataBackupSection() {
  const { data, replaceAppData, showFlash } = useApp()
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<{ preview: BackupPreview; raw: string } | null>(null)
  const [keepProfile, setKeepProfile] = useState(true)
  const [importError, setImportError] = useState<string | null>(null)

  const localHasProfile = data ? currentHasProfile(data) : false

  if (!data) return null

  const onPickFile = () => {
    setImportError(null)
    inputRef.current?.click()
  }

  const onFileChange = async (file: File | undefined) => {
    if (!file) return
    const text = await file.text()
    const result = await parseBackupJson(text)
    if (!result.ok) {
      setImportError(result.error)
      showFlash(result.error, 'error')
      return
    }
    setKeepProfile(defaultKeepProfile(result.preview, localHasProfile))
    setPending({ preview: result.preview, raw: text })
  }

  const showKeepCheckbox =
    pending != null &&
    localHasProfile &&
    (!pending.preview.hasUserProfile || !pending.preview.hasRoutinePrefs)

  return (
    <Card id="data-backup-section" className="space-y-3 scroll-mt-24">
      <div>
        <h3 className="text-sm font-semibold text-slate-200">Copia de seguridad</h3>
        <p className="mt-1 text-sm text-slate-400">
          Exporta o restaura tus datos locales (gimnasio, salud y check-ins). El archivo incluye versión de esquema{' '}
          {BACKUP_SCHEMA_VERSION} y checksum SHA-256 del bloque de datos.
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          className="flex-1"
          variant="secondary"
          onClick={() => {
            void downloadBackup(data).catch(() => showFlash('No se pudo exportar la copia', 'error'))
          }}
        >
          Exportar JSON
        </Button>
        <Button className="flex-1" variant="secondary" onClick={onPickFile}>
          Importar JSON
        </Button>
      </div>
      {importError ? (
        <p className="text-sm text-red-400" role="alert">
          {importError}
        </p>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="sr-only"
        onChange={(e) => {
          void onFileChange(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      {pending ? (
        <Sheet title="Importar copia" onClose={() => setPending(null)} size="auto" layer={70}>
          <div className="flex flex-col gap-4">
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {buildImportMessage(pending.preview, keepProfile, localHasProfile)}
            </p>
            {showKeepCheckbox ? (
              <label className="flex cursor-pointer items-start gap-3 rounded-radius-md border border-slate-700 bg-surface/80 p-3 text-sm text-slate-200">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-accent"
                  checked={keepProfile}
                  onChange={(e) => setKeepProfile(e.target.checked)}
                />
                <span>Conservar perfil y rutinas actuales en este dispositivo</span>
              </label>
            ) : null}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" className="flex-1" onClick={() => setPending(null)}>
                Cancelar
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={() => {
                  void (async () => {
                    const result = await parseBackupJson(pending.raw)
                    if (!result.ok) {
                      showFlash(result.error, 'error')
                      setPending(null)
                      return
                    }
                    const merged = mergeImportedApp(result.backup.app, data, keepProfile)
                    replaceAppData(merged)
                    showFlash('Copia importada correctamente')
                    setPending(null)
                  })()
                }}
              >
                Sí, importar
              </Button>
            </div>
          </div>
        </Sheet>
      ) : null}
    </Card>
  )
}