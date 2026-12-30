import type { ReactNode } from 'react'
import hero from '../assets/hero.png'
import { cn } from '../lib/cn'

export function Layout({
  title,
  subtitle,
  compact,
  variant = 'default',
  children,
}: {
  title: string
  subtitle?: string
  compact?: boolean
  variant?: 'default' | 'dashboard'
  children: ReactNode
}) {
  return (
    <div className="app-shell relative min-h-dvh">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-surface/90 backdrop-blur-md">
        <div
          className={cn(
            'mx-auto max-w-lg px-4 pt-[max(0.75rem,env(safe-area-inset-top))]',
            compact ? 'pb-2' : 'pb-4',
          )}
          style={{
            backgroundImage:
              variant === 'dashboard'
                ? `radial-gradient(ellipse 80% 60% at 50% -20%, rgba(34,197,94,0.22), transparent 70%), linear-gradient(180deg, rgba(30,41,59,0.55) 0%, rgba(15,23,42,0.95) 85%), url(${hero})`
                : `linear-gradient(180deg, rgba(34,197,94,0.14) 0%, rgba(15,23,42,0.92) 75%), url(${hero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div
            className={cn(
              'rounded-radius-lg border border-slate-700/40 bg-surface/85 shadow-lg shadow-black/20 backdrop-blur-md',
              compact ? 'px-3 py-2' : 'p-4',
              variant === 'dashboard' && !compact && 'ring-1 ring-accent/10',
            )}
          >
            <h1 className={cn('font-bold tracking-tight text-white', compact ? 'text-lg' : 'text-2xl')}>{title}</h1>
            {!compact && subtitle ? (
              <p className="mt-1 text-sm leading-snug text-slate-400">{subtitle}</p>
            ) : null}
          </div>
        </div>
      </header>
      <main id="contenido" className="mx-auto max-w-lg px-4 py-4">
        {children}
      </main>
    </div>
  )
}