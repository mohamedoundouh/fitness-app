import type { ReactNode } from 'react'
import { cn } from '../lib/cn'

type Variant = 'default' | 'compact'

export function Layout({
  title,
  subtitle,
  variant = 'default',
  children,
}: {
  title: string
  subtitle?: string
  variant?: Variant
  children: ReactNode
}) {
  const compact = variant === 'compact'

  return (
    <div className="relative min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-surface/90 backdrop-blur-md">
        <div
          className={cn(
            'mx-auto max-w-lg bg-cover bg-center px-4 pt-[max(1rem,env(safe-area-inset-top))]',
            compact ? 'pb-2' : 'pb-4',
          )}
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(34,197,94,0.12) 0%, transparent 70%), url(https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80)',
            minHeight: compact ? '5.5rem' : '9.25rem',
          }}
        >
          <div
            className={cn(
              'rounded-2xl bg-surface/85 backdrop-blur-sm',
              compact ? 'p-2.5' : 'p-4',
            )}
          >
            <h1 className={cn('font-bold tracking-tight text-white', compact ? 'text-lg' : 'text-2xl')}>
              {title}
            </h1>
            {subtitle ? (
              <p className={cn('text-slate-400', compact ? 'mt-0.5 text-xs' : 'mt-1 text-sm')}>{subtitle}</p>
            ) : null}
          </div>
        </div>
      </header>
      <main
        className="mx-auto max-w-lg px-4 py-4"
        style={{ paddingBottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
      >
        {children}
      </main>
    </div>
  )
}