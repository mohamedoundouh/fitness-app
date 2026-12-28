import { MoreVertical, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { volumeForSession } from '../../lib/stats'
import type { GymSession } from '../../lib/types'
import { Button } from '../ui'

interface Props {
  session: GymSession
  onAddExercise: () => void
  onOpenCatalog: () => void
  onDeleteSession: () => void
}

export function SessionToolbar({ session, onAddExercise, onOpenCatalog, onDeleteSession }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const volume = volumeForSession(session)
  const canDelete = session.exercises.length > 0

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menuOpen])

  return (
    <div className="sticky top-[calc(5.5rem+env(safe-area-inset-top))] z-20 -mx-4 border-b border-slate-800/80 bg-surface/95 px-4 py-2 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-slate-500">Volumen</p>
          <p className="truncate text-sm font-semibold text-slate-100">
            {volume.toLocaleString('es-ES')} kg·rep
          </p>
        </div>
        <Button className="shrink-0" onClick={onAddExercise}>
          <Plus className="h-4 w-4" />
          Ejercicio
        </Button>
        <div className="relative shrink-0" ref={menuRef}>
          <Button
            variant="secondary"
            className="min-w-11 px-2"
            aria-label="Más acciones"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <MoreVertical className="h-5 w-5" />
          </Button>
          {menuOpen ? (
            <div className="absolute right-0 top-full z-30 mt-1 min-w-[12rem] overflow-hidden rounded-xl border border-slate-600 bg-surface-elevated py-1 shadow-xl">
              <button
                type="button"
                className="flex min-h-11 w-full items-center px-4 text-left text-sm text-slate-200 hover:bg-slate-800"
                onClick={() => {
                  setMenuOpen(false)
                  onOpenCatalog()
                }}
              >
                Gestionar catálogo
              </button>
              {canDelete ? (
                <button
                  type="button"
                  className="flex min-h-11 w-full items-center px-4 text-left text-sm text-red-300 hover:bg-slate-800"
                  onClick={() => {
                    setMenuOpen(false)
                    onDeleteSession()
                  }}
                >
                  Eliminar sesión
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}