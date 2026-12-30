import { useRef, useState } from 'react'
import { useApp } from '../context/useApp'
import { downloadBackup, parseBackupJson, type BackupPreview } from '../lib/backup'
import { Button, Card } from './ui'
import { ConfirmDialog } from './ConfirmDialog'

export function DataBackupSection() {
  const { data, replaceAppData, showFlash } = useApp()
  const inputRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<{ preview: BackupPreview; raw: string } | null>(null)
  const [importError, setImportError] = useState<string | null>(null)

  if (!data) return null

  const onPickFile = () => {
    setImportError(null)
    inputRef.current?.click()
  }

  const onFileChange = async (file: File | undefined) => {
    if (!file) return
    const text = await file.text()
    const result = parseBackupJson(text)
    if (!result.ok) {
      setImportError(result.error)
      showFlash(result.error, 'error')
      return
    }
    setPending({ preview: result.preview, raw: text })
  }

  return (
  <Card className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-slate-200">Copia de seguridad</h3>
        <p className="mt-1 text-sm text-slate-400">
          Exporta o restaura tus datos locales (gimnasio, salud y check-ins). El archivo incluye versión de esquema{' '}
          {3}.
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button className="flex-1" variant="secondary" onClick={() => downloadBackup(data)}>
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

      <ConfirmDialog
        open={pending != null}
        title="Importar copia"
        message={
          pending
            ? `Se sustituirán todos los datos de este dispositivo:\n· ${pending.preview.sessions} sesiones\n· ${pending.preview.healthLogs} registros de salud\n· ${pending.preview.checkIns} check-ins\n· ${pending.preview.exercises} ejercicios\n\n¿Continuar?`
            : ''
        }
        confirmLabel="Sí, importar"
        destructive
        onConfirm={() => {
          if (!pending) return
          const result = parseBackupJson(pending.raw)
          if (!result.ok) {
            showFlash(result.error, 'error')
            setPending(null)
            return
          }
          replaceAppData(result.backup.app)
          showFlash('Copia importada correctamente')
          setPending(null)
        }}
        onCancel={() => setPending(null)}
      />
    </Card>
  )
}