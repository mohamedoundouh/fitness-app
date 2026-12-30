import { useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { createPinSalt, hashPin } from '../../lib/profilePin'
import { EXPERIENCE_LABEL, GOAL_LABEL, templateById, suggestTemplateId } from '../../lib/routineEngine'
import type { AvoidPattern, ExperienceLevel, TrainingGoal } from '../../lib/types'
import type { AppContextValue } from '../../context/app-context'
import { Button, Card, FilterChip, Input, Label } from '../ui'
import { FadeIn } from '../motion/MotionPrimitives'

const GOALS: TrainingGoal[] = ['hipertrofia', 'fuerza', 'perdida_grasa', 'salud']
const EXPERIENCE: ExperienceLevel[] = ['beginner', 'intermediate', 'advanced']
const DAYS = [2, 3, 4, 5, 6] as const
const AVOID: { id: AvoidPattern; label: string }[] = [
  { id: 'squat', label: 'Sentadilla' },
  { id: 'hinge', label: 'Bisagra (peso muerto)' },
  { id: 'horizontal_press', label: 'Press horizontal' },
  { id: 'vertical_press', label: 'Press vertical' },
  { id: 'vertical_pull', label: 'Jalón vertical' },
  { id: 'overhead', label: 'Por encima cabeza' },
]

type OnboardingPayload = Parameters<AppContextValue['completeOnboarding']>[0]

export function OnboardingFlow({ onComplete }: { onComplete: (payload: OnboardingPayload) => void }) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [goal, setGoal] = useState<TrainingGoal>('hipertrofia')
  const [experience, setExperience] = useState<ExperienceLevel>('beginner')
  const [daysPerWeek, setDaysPerWeek] = useState(3)
  const [avoidPatterns, setAvoidPatterns] = useState<AvoidPattern[]>([])
  const [pin, setPin] = useState('')
  const [pinConfirm, setPinConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const previewTemplate = useMemo(() => {
    const id = suggestTemplateId({ goal, experience, daysPerWeek })
    return templateById(id)
  }, [goal, experience, daysPerWeek])

  const toggleAvoid = (id: AvoidPattern) => {
    setAvoidPatterns((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]))
  }

  const finish = async (withPin: boolean) => {
    const trimmed = name.trim()
    if (trimmed.length < 2) {
      setError('Escribe cómo te llamamos (mínimo 2 caracteres).')
      return
    }
    setError(null)
    setBusy(true)
    try {
      let pinSalt: string | undefined
      let pinHash: string | undefined
      if (withPin) {
        if (pin.length < 4 || pin.length > 8) {
          setError('El PIN debe tener entre 4 y 8 dígitos.')
          setBusy(false)
          return
        }
        if (pin !== pinConfirm) {
          setError('Los PIN no coinciden.')
          setBusy(false)
          return
        }
        pinSalt = createPinSalt()
        pinHash = await hashPin(pin, pinSalt)
      }
      onComplete({
        displayName: trimmed,
        goal,
        experience,
        daysPerWeek,
        avoidPatterns: avoidPatterns.length ? avoidPatterns : undefined,
        pinSalt,
        pinHash,
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))]">
      <FadeIn className="mx-auto w-full max-w-lg flex-1 space-y-4">
        <div className="flex items-center gap-2 text-accent">
          <Sparkles className="h-6 w-6" aria-hidden />
          <p className="text-sm font-medium uppercase tracking-wide">Bienvenido</p>
        </div>

        {step === 0 ? (
          <Card className="space-y-4">
            <h1 className="text-2xl font-bold text-white">Tu perfil local</h1>
            <p className="text-sm leading-relaxed text-slate-400">
              Sin servidor: nombre, objetivo y PIN opcional solo en este dispositivo. OAuth real (Google/Apple)
              necesitaría backend — aquí es un perfil offline privado.
            </p>
            <div>
              <Label htmlFor="onb-name">¿Cómo te llamamos?</Label>
              <Input
                id="onb-name"
                autoComplete="nickname"
                placeholder="Mohamed"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <Button
              className="w-full"
              onClick={() => {
                if (name.trim().length < 2) setError('Nombre demasiado corto.')
                else {
                  setError(null)
                  setStep(1)
                }
              }}
            >
              Continuar
            </Button>
          </Card>
        ) : null}

        {step === 1 ? (
          <Card className="space-y-4">
            <h2 className="text-xl font-bold text-white">Objetivo y experiencia</h2>
            <p className="text-sm text-slate-400">Ajustamos plantillas, volumen y mensajes RIR.</p>
            <FieldChips
              label="Objetivo"
              options={GOALS.map((g) => ({ id: g, label: GOAL_LABEL[g] }))}
              active={goal}
              onPick={(g) => setGoal(g as TrainingGoal)}
            />
            <FieldChips
              label="Experiencia"
              options={EXPERIENCE.map((e) => ({ id: e, label: EXPERIENCE_LABEL[e] }))}
              active={experience}
              onPick={(e) => setExperience(e as ExperienceLevel)}
            />
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setStep(0)}>
                Atrás
              </Button>
              <Button className="flex-1" onClick={() => setStep(2)}>
                Continuar
              </Button>
            </div>
          </Card>
        ) : null}

        {step === 2 ? (
          <Card className="space-y-4">
            <h2 className="text-xl font-bold text-white">Días por semana</h2>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <FilterChip key={d} active={daysPerWeek === d} onClick={() => setDaysPerWeek(d)}>
                  {d} días
                </FilterChip>
              ))}
            </div>
            <p className="rounded-radius-md border border-slate-700/80 bg-slate-900/50 p-3 text-sm text-slate-300">
              Plantilla sugerida: <span className="font-medium text-slate-100">{previewTemplate.label}</span> —{' '}
              {previewTemplate.description}
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setStep(1)}>
                Atrás
              </Button>
              <Button className="flex-1" onClick={() => setStep(3)}>
                Continuar
              </Button>
            </div>
          </Card>
        ) : null}

        {step === 3 ? (
          <Card className="space-y-4">
            <h2 className="text-xl font-bold text-white">Limitaciones (opcional)</h2>
            <p className="text-sm text-slate-400">Filtramos sugerencias y sustituciones; no sustituye criterio médico.</p>
            <div className="flex flex-wrap gap-2">
              {AVOID.map((opt) => (
                <FilterChip key={opt.id} active={avoidPatterns.includes(opt.id)} onClick={() => toggleAvoid(opt.id)}>
                  {opt.label}
                </FilterChip>
              ))}
            </div>
            <p className="text-xs text-slate-500">Puedes cambiar todo esto después en Salud → Perfil.</p>
            <div className="flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setStep(2)}>
                Atrás
              </Button>
              <Button className="flex-1" onClick={() => setStep(4)}>
                Continuar
              </Button>
            </div>
          </Card>
        ) : null}

        {step === 4 ? (
          <Card className="space-y-4">
            <h2 className="text-xl font-bold text-white">PIN opcional</h2>
            <p className="text-sm text-slate-400">4–8 dígitos, solo en el dispositivo. No se envía a internet.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="onb-pin">PIN</Label>
                <Input
                  id="onb-pin"
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                />
              </div>
              <div>
                <Label htmlFor="onb-pin2">Repetir PIN</Label>
                <Input
                  id="onb-pin2"
                  type="password"
                  inputMode="numeric"
                  autoComplete="new-password"
                  value={pinConfirm}
                  onChange={(e) => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 8))}
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button variant="secondary" className="flex-1" disabled={busy} onClick={() => void finish(false)}>
                Saltar PIN
              </Button>
              <Button className="flex-1" disabled={busy} onClick={() => void finish(true)}>
                Guardar y empezar
              </Button>
            </div>
          </Card>
        ) : null}

        {error ? (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        ) : null}

        <div className="flex justify-center gap-1.5 pt-2">
          {[0, 1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={`h-1.5 w-6 rounded-full transition ${i === step ? 'bg-accent' : 'bg-slate-700'}`}
              aria-hidden
            />
          ))}
        </div>
      </FadeIn>
    </div>
  )
}

function FieldChips({
  label,
  options,
  active,
  onPick,
}: {
  label: string
  options: { id: string; label: string }[]
  active: string
  onPick: (id: string) => void
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <FilterChip key={opt.id} active={active === opt.id} onClick={() => onPick(opt.id)}>
            {opt.label}
          </FilterChip>
        ))}
      </div>
    </div>
  )
}