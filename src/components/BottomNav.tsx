import { motion } from 'framer-motion'
import { Activity, Apple, Dumbbell, HeartPulse, Sun } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'

export type TabId = 'home' | 'gym' | 'nutrition' | 'salud' | 'stats'

export type TabNavigateOptions = { scrollToId?: string }

export type TabNavigate = (tab: TabId, options?: TabNavigateOptions) => void

const tabs: { id: TabId; label: string; icon: typeof Dumbbell }[] = [
  { id: 'home', label: 'Hoy', icon: Sun },
  { id: 'gym', label: 'Entreno', icon: Dumbbell },
  { id: 'nutrition', label: 'Nutrición', icon: Apple },
  { id: 'salud', label: 'Salud', icon: HeartPulse },
  { id: 'stats', label: 'Progreso', icon: Activity },
]

export function BottomNav({ active, onChange }: { active: TabId; onChange: (t: TabId) => void }) {
  const reduced = useReducedMotion()
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800/90 bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_32px_rgba(0,0,0,0.35)] backdrop-blur-md"
      aria-label="Secciones"
    >
      <div className="mx-auto flex max-w-lg px-0.5">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onChange(id)}
              className={cn(
                'relative flex min-h-[3.35rem] flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-medium leading-tight transition sm:text-xs',
                isActive ? 'text-accent' : 'text-slate-400 hover:text-slate-200',
              )}
            >
              {isActive && !reduced ? (
                <motion.span
                  layoutId="tab-indicator"
                  className="absolute inset-x-2 top-0.5 h-0.5 rounded-full bg-accent shadow-[0_0_12px_rgba(34,197,94,0.55)]"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              ) : isActive ? (
                <span className="absolute inset-x-2 top-0.5 h-0.5 rounded-full bg-accent" aria-hidden />
              ) : null}
              <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={isActive ? 2.5 : 2} aria-hidden />
              <span className="max-w-[4.25rem] truncate">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}