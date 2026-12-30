import { Plus, Trash2 } from 'lucide-react'
import { useApp } from '../../context/useApp'
import type { CardioBlock, GymSession, MobilityBlock, SessionBlock } from '../../lib/types'
import { describeCardioBlock } from '../../lib/sessionSummary'
import { Button, Card, IconButton, Input, Label } from '../ui'

function BlockCard({
  session,
  block,
  onRemove,
}: {
  session: GymSession
  block: SessionBlock
  onRemove: () => void
}) {
  const { data, updateSessionBlock } = useApp()
  const weightKg = data?.healthLogs?.find((l) => l.date === session.date)?.weightKg
  const profile = data?.userProfile

  const title = block.kind === 'cardio' ? 'Cardio' : 'Movilidad'
  const summary =
    block.kind === 'cardio'
      ? describeCardioBlock(block, weightKg, profile)
      : `${block.label ?? 'Movilidad'} · ${block.durationMinutes} min`

  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-slate-100">{title}</p>
          <p className="mt-1 text-xs text-slate-500">{summary}</p>
        </div>
        <IconButton label={`Quitar bloque ${title}`} variant="danger" onClick={onRemove}>
          <Trash2 className="h-5 w-5" />
        </IconButton>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor={`${block.id}-dur`}>Duración (min)</Label>
          <Input
            id={`${block.id}-dur`}
            type="number"
            inputMode="numeric"
            min={1}
            value={block.durationMinutes}
            onChange={(e) =>
              updateSessionBlock(session.id, block.id, {
                durationMinutes: Math.max(1, Number(e.target.value) || 1),
              })
            }
          />
        </div>
        {block.kind === 'cardio' ? (
          <>
            <div>
              <Label htmlFor={`${block.id}-dist`}>Distancia (km)</Label>
              <Input
                id={`${block.id}-dist`}
                type="number"
                inputMode="decimal"
                min={0}
                step={0.1}
                value={block.distanceKm ?? ''}
                placeholder="Opcional"
                onChange={(e) => {
                  const v = e.target.value
                  updateSessionBlock(session.id, block.id, {
                    distanceKm: v === '' ? undefined : Math.max(0, Number(v)),
                  } as Partial<CardioBlock>)
                }}
              />
            </div>
            <div>
              <Label htmlFor={`${block.id}-avg-hr`}>FC media (lpm)</Label>
              <Input
                id={`${block.id}-avg-hr`}
                type="number"
                inputMode="numeric"
                value={block.avgHeartRateBpm ?? ''}
                placeholder="Opcional"
                onChange={(e) => {
                  const v = e.target.value
                  updateSessionBlock(session.id, block.id, {
                    avgHeartRateBpm: v === '' ? undefined : Number(v),
                  } as Partial<CardioBlock>)
                }}
              />
            </div>
            <div>
              <Label htmlFor={`${block.id}-max-hr`}>FC máx (lpm)</Label>
              <Input
                id={`${block.id}-max-hr`}
                type="number"
                inputMode="numeric"
                value={block.maxHeartRateBpm ?? ''}
                placeholder="Opcional"
                onChange={(e) => {
                  const v = e.target.value
                  updateSessionBlock(session.id, block.id, {
                    maxHeartRateBpm: v === '' ? undefined : Number(v),
                  } as Partial<CardioBlock>)
                }}
              />
            </div>
          </>
        ) : (
          <div className="sm:col-span-2">
            <Label htmlFor={`${block.id}-label`}>Enfoque</Label>
            <Input
              id={`${block.id}-label`}
              value={block.label ?? ''}
              placeholder="Ej. cadera, espalda"
              onChange={(e) =>
                updateSessionBlock(session.id, block.id, {
                  label: e.target.value || undefined,
                } as Partial<MobilityBlock>)
              }
            />
          </div>
        )}
      </div>
    </Card>
  )
}

export function SessionBlocksSection({ session }: { session: GymSession }) {
  const { addSessionBlock, removeSessionBlock } = useApp()
  const blocks = session.blocks ?? []

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          className="flex-1 min-w-[9rem]"
          onClick={() =>
            addSessionBlock(session.id, {
              kind: 'cardio',
              durationMinutes: 20,
              label: 'Cardio',
            })
          }
        >
          <Plus className="h-4 w-4" />
          Añadir cardio
        </Button>
        <Button
          variant="secondary"
          className="flex-1 min-w-[9rem]"
          onClick={() =>
            addSessionBlock(session.id, {
              kind: 'mobility',
              durationMinutes: 10,
              label: 'Movilidad',
            })
          }
        >
          <Plus className="h-4 w-4" />
          Añadir movilidad
        </Button>
      </div>
      {blocks.map((block) => (
        <BlockCard
          key={block.id}
          session={session}
          block={block}
          onRemove={() => removeSessionBlock(session.id, block.id)}
        />
      ))}
    </div>
  )
}