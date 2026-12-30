import { useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { verifyPin } from '../../lib/profilePin'
import type { UserProfile } from '../../lib/types'
import { Button, Card, Input, Label } from '../ui'
import { FadeIn } from '../motion/MotionPrimitives'

export function PinGate({
  profile,
  onUnlock,
}: {
  profile: UserProfile
  onUnlock: () => void
}) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (!profile.pinSalt || !profile.pinHash) {
      onUnlock()
      return
    }
    setBusy(true)
    setError(null)
    try {
      const ok = await verifyPin(pin, profile.pinSalt, profile.pinHash)
      if (ok) {
        onUnlock()
        setPin('')
      } else {
        setError('PIN incorrecto.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface px-4">
      <FadeIn className="w-full max-w-sm">
        <Card className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
            <LockKeyhole className="h-6 w-6" aria-hidden />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Hola, {profile.displayName}</h1>
            <p className="mt-1 text-sm text-slate-400">Introduce tu PIN para abrir la app en este dispositivo.</p>
          </div>
          <div className="text-left">
            <Label htmlFor="pin-unlock">PIN</Label>
            <Input
              id="pin-unlock"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void submit()
              }}
            />
          </div>
          {error ? (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          ) : null}
          <Button className="w-full" disabled={busy || pin.length < 4} onClick={() => void submit()}>
            Desbloquear
          </Button>
        </Card>
      </FadeIn>
    </div>
  )
}