import { useState } from 'react'
import { ChevronDown, ChevronUp, UserRound } from 'lucide-react'
import { useApp } from '../../context/useApp'
import { createPinSalt, hashPin, isPinConfigured } from '../../lib/profilePin'
import {
  EXPERIENCE_LABEL,
  GOAL_LABEL,
  defaultRoutinePrefs,
} from '../../lib/routineEngine'
import type { AvoidPattern, ExperienceLevel, TrainingGoal, UserProfile } from '../../lib/types'
import type { UiMode } from '../../lib/uiMode'
import { themePreferenceForUi, type ThemePreference } from '../../lib/theme'
import { Button, FilterChip, Input, Label } from '../ui'

const GOALS: TrainingGoal[] = ['hipertrofia', 'fuerza', 'perdida_grasa', 'salud']
const EXPERIENCE: ExperienceLevel[] = ['beginner', 'intermediate', 'advanced']
const DAYS = [2, 3, 4, 5, 6] as const
const AVOID: { id: AvoidPattern; label: string }[] = [
  { id: 'squat', label: 'Evitar sentadilla' },
  { id: 'hinge', label: 'Evitar bisagra' },
  { id: 'horizontal_press', label: 'Sin press horizontal' },
  { id: 'vertical_press', label: 'Sin press vertical' },
  { id: 'vertical_pull', label: 'Sin jalón vertical' },
  { id: 'overhead', label: 'Sin overhead' },
]

export function UserProfileSection() {
  const { data, updateUserProfile, updateRoutinePrefs, showFlash } = useApp()
  const [open, setOpen] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [pin, setPin] = useState('')
  const [pin2, setPin2] = useState('')
  const [busy, setBusy] = useState(false)

  if (!data?.userProfile?.onboardingComplete) return null

  const profile = data.userProfile

  const saveName = () => {
    const trimmed = (nameDraft || profile.displayName).trim()
    if (trimmed.length < 2) {
      showFlash('El nombre debe tener al menos 2 caracteres.', 'error')
      return
    }
    updateUserProfile({ displayName: trimmed })
    setNameDraft('')
    showFlash('Perfil actualizado')
  }

  const setGoal = (goal: TrainingGoal) => {
    const next = { ...profile, goal }
    updateUserProfile({ goal })
    updateRoutinePrefs(defaultRoutinePrefs(next))
    showFlash(`Objetivo: ${GOAL_LABEL[goal]}`)
  }

  const setExperience = (experience: ExperienceLevel) => {
    const next = { ...profile, experience }
    updateUserProfile({ experience })
    updateRoutinePrefs(defaultRoutinePrefs(next))
  }

  const setDays = (daysPerWeek: number) => {
    const next = { ...profile, daysPerWeek }
    updateUserProfile({ daysPerWeek })
    updateRoutinePrefs(defaultRoutinePrefs(next))
  }

  const toggleAvoid = (id: AvoidPattern) => {
    const current = profile.avoidPatterns ?? []
    const next = current.includes(id) ? current.filter((p) => p !== id) : [...current, id]
    updateUserProfile({ avoidPatterns: next.length ? next : undefined })
  }

  const applyPin = async () => {
    if (!pin) {
      updateUserProfile({ pinHash: undefined, pinSalt: undefined })
      setPin('')
      setPin2('')
      showFlash('PIN eliminado')
      return
    }
    if (pin.length < 4 || pin.length > 8) {
      showFlash('PIN entre 4 y 8 dígitos.', 'error')
      return
    }
    if (pin !== pin2) {
      showFlash('Los PIN no coinciden.', 'error')
      return
    }
    setBusy(true)
    try {
      const pinSalt = createPinSalt()
      const pinHash = await hashPin(pin, pinSalt)
      updateUserProfile({ pinSalt, pinHash })
      setPin('')
      setPin2('')
      showFlash('PIN guardado en este dispositivo')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-radius-lg border border-slate-800 bg-surface-elevated/60 px-4 py-3">
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-2 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-2 text-sm text-slate-300">
          <UserRound className="h-5 w-5 text-accent" aria-hidden />
          {profile.displayName} · {GOAL_LABEL[profile.goal]}
          {profile.daysPerWeek ? ` · ${profile.daysPerWeek} d/sem` : ''}
          {isPinConfigured(profile) ? ' · PIN' : ''}
        </span>
        {open ? <ChevronUp className="h-5 w-5 text-slate-500" /> : <ChevronDown className="h-5 w-5 text-slate-500" />}
      </button>
      {open ? (
        <div className="mt-3 space-y-4 border-t border-slate-800 pt-3">
          <div>
            <Label htmlFor="profile-name">Nombre</Label>
            <div className="flex gap-2">
              <Input
                id="profile-name"
                value={nameDraft || profile.displayName}
                onChange={(e) => setNameDraft(e.target.value)}
              />
              <Button variant="secondary" className="shrink-0" onClick={saveName}>
                Guardar
              </Button>
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Interfaz</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'simple' as UiMode, label: 'Simple (recomendado)' },
                  { id: 'expert' as UiMode, label: 'Experto' },
                ] as const
              ).map((opt) => (
                <FilterChip
                  key={opt.id}
                  active={(profile.uiMode ?? 'simple') === opt.id}
                  onClick={() => {
                    const next: Pick<UserProfile, 'uiMode'> =
                      opt.id === 'simple' ? { uiMode: 'simple' } : { uiMode: 'expert' }
                    updateUserProfile(next)
                    showFlash(opt.id === 'expert' ? 'Modo experto activado' : 'Modo simple activado')
                  }}
                >
                  {opt.label}
                </FilterChip>
              ))}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Simple oculta RPE avanzado, suplementos y medidas Navy. Solo se guarda al cambiar aquí.
            </p>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Tema</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'light' as ThemePreference, label: 'Claro' },
                  { id: 'dark' as ThemePreference, label: 'Oscuro' },
                  { id: 'system' as ThemePreference, label: 'Sistema' },
                ] as const
              ).map((opt) => (
                <FilterChip
                  key={opt.id}
                  active={themePreferenceForUi(profile) === opt.id}
                  onClick={() => {
                    updateUserProfile({ themePreference: opt.id })
                    const label =
                      opt.id === 'light' ? 'Tema claro' : opt.id === 'dark' ? 'Tema oscuro' : 'Tema del sistema'
                    showFlash(label)
                  }}
                >
                  {opt.label}
                </FilterChip>
              ))}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Sistema sigue el modo del dispositivo. Sin cambiar aquí, se mantiene el aspecto oscuro.
            </p>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Objetivo</p>
            <div className="flex flex-wrap gap-2">
              {GOALS.map((g) => (
                <FilterChip key={g} active={profile.goal === g} onClick={() => setGoal(g)}>
                  {GOAL_LABEL[g]}
                </FilterChip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Experiencia</p>
            <div className="flex flex-wrap gap-2">
              {EXPERIENCE.map((e) => (
                <FilterChip key={e} active={profile.experience === e} onClick={() => setExperience(e)}>
                  {EXPERIENCE_LABEL[e]}
                </FilterChip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
              Frecuencia cardíaca (Karvonen)
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <Label htmlFor="profile-rest-hr">Reposo (lpm)</Label>
                <Input
                  id="profile-rest-hr"
                  type="number"
                  inputMode="numeric"
                  placeholder="Ej. 60"
                  value={profile.restingHeartRateBpm ?? ''}
                  onChange={(e) => {
                    const v = e.target.value
                    updateUserProfile({
                      restingHeartRateBpm: v === '' ? undefined : Math.max(35, Number(v) || 35),
                    })
                  }}
                />
              </div>
              <div>
                <Label htmlFor="profile-max-hr">Máxima (lpm)</Label>
                <Input
                  id="profile-max-hr"
                  type="number"
                  inputMode="numeric"
                  placeholder="Ej. 185"
                  value={profile.maxHeartRateBpm ?? ''}
                  onChange={(e) => {
                    const v = e.target.value
                    updateUserProfile({
                      maxHeartRateBpm: v === '' ? undefined : Math.max(100, Number(v) || 100),
                    })
                  }}
                />
              </div>
            </div>
            <p className="mt-1 text-xs text-slate-500">Opcional: para zonas en bloques de cardio.</p>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Días / semana</p>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((d) => (
                <FilterChip key={d} active={profile.daysPerWeek === d} onClick={() => setDays(d)}>
                  {d}
                </FilterChip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">Patrones a evitar</p>
            <div className="flex flex-wrap gap-2">
              {AVOID.map((opt) => (
                <FilterChip
                  key={opt.id}
                  active={(profile.avoidPatterns ?? []).includes(opt.id)}
                  onClick={() => toggleAvoid(opt.id)}
                >
                  {opt.label}
                </FilterChip>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Perfil local sin nube. Inicio OAuth real requiere backend.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <Label htmlFor="profile-pin">Nuevo PIN</Label>
              <Input
                id="profile-pin"
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
              />
            </div>
            <div>
              <Label htmlFor="profile-pin2">Repetir</Label>
              <Input
                id="profile-pin2"
                type="password"
                inputMode="numeric"
                value={pin2}
                onChange={(e) => setPin2(e.target.value.replace(/\D/g, '').slice(0, 8))}
              />
            </div>
          </div>
          <Button variant="secondary" className="w-full" disabled={busy} onClick={() => void applyPin()}>
            {pin ? 'Guardar PIN' : 'Quitar PIN'}
          </Button>
        </div>
      ) : null}
    </div>
  )
}