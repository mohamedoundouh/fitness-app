import { Activity, Dumbbell, HeartPulse } from 'lucide-react'
import { cn } from '../lib/cn'

export type TabId = 'gym' | 'salud' | 'stats'

const tabs: { id: TabId; label: string; icon: typeof Dumbbell }[] = [
  { id: 'gym', label: 'Gimnasio', icon: Dumbbell },
  { id: 'salud', label: 'Salud', icon: HeartPulse },
  { id: 'stats', label: 'Estadísticas', icon: Activity },
]

export function BottomNav({ active, onChange }: { active: TabId; onChange: (t: TabId) => void }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md">
      <div className="mx-auto flex max-w-lg">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={cn(
                'flex min-h-[3.25rem] flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium transition',
                isActive ? 'text-accent' : 'text-slate-500 hover:text-slate-300',
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={isActive ? 2.5 : 2} />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}