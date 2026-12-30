import { AlertTriangle } from 'lucide-react'
import { Button } from './ui'
import { Sheet } from './ui'

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  destructive,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  destructive?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open) return null

  return (
    <Sheet title={title} onClose={onCancel} size="auto" layer={70}>
      <div className="flex flex-col gap-4">
        <div className="flex gap-3">
          <ConfirmIcon />
          <p className="text-sm leading-relaxed text-slate-300">{message}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button variant="secondary" className="flex-1" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            className="flex-1"
            onClick={() => {
              onConfirm()
              onCancel()
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Sheet>
  )
}

function ConfirmIcon() {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-radius-md bg-danger/15 text-danger">
      <AlertTriangle className="h-5 w-5" aria-hidden />
    </span>
  )
}
