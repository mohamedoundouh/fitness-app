import { useApp } from '../../context/useApp'
import type { QuickSessionTemplateId } from '../../lib/types'
import { QUICK_SESSION_TEMPLATES } from '../../lib/sessionTemplates'
import { Button, Card } from '../ui'

export function QuickSessionTemplates({
  sessionId,
  disabled,
}: {
  sessionId: string
  disabled?: boolean
}) {
  const { applyQuickSessionTemplate, showFlash } = useApp()

  const apply = (id: QuickSessionTemplateId) => {
    applyQuickSessionTemplate(sessionId, id)
    const meta = QUICK_SESSION_TEMPLATES.find((t) => t.id === id)
    showFlash(`Plantilla «${meta?.label ?? id}» aplicada`)
  }

  return (
    <Card className="space-y-3">
      <div>
        <p className="font-semibold text-slate-100">Plantillas rápidas</p>
        <p className="text-sm text-slate-400">Rellenan ejercicios y bloques sin copiar a mano.</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {QUICK_SESSION_TEMPLATES.map((t) => (
          <Button
            key={t.id}
            variant="secondary"
            className="min-h-11 flex-1 sm:min-w-[7.5rem]"
            disabled={disabled}
            onClick={() => apply(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>
    </Card>
  )
}