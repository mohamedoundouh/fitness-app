import { motion } from 'framer-motion'
import { Activity, Dumbbell, HeartPulse } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

export type TabId = 'gym' | 'salud' | 'stats'

const tabs: { id: TabId; label: string; icon: typeof Dumbbell }[] = [
  { id: 'gym', label: 'Gimnasio', icon: Dumbbell },
  { id: 'salud', label: 'Salud', icon: HeartPulse },
  { id: 'stats', label: 'Estadísticas', icon: Activity },
]

export function BottomNav({ active, onChange }: { active: TabId; onChange: (t: TabId) => void }) {
  const reduced = useReducedMotion()
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      aria-label="Secciones"
    >
      <div className="mx-auto flex max-w-lg">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onChange(id)}
              className={cn(
                'relative flex min-h-[3.25rem] flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium transition',
                isActive ? 'text-accent' : 'text-slate-400 hover:text-slate-200',
              )}
            >
              {isActive && !reduced ? (
                <motion.span
                  layoutId="tab-indicator"
                  className="absolute inset-x-3 top-1 h-0.5 rounded-full bg-accent"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              ) : null}
              <Icon className="h-6 w-6" strokeWidth={isActive ? 2.5 : 2} aria-hidden />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
