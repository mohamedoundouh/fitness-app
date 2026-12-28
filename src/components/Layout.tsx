import type { ReactNode } from 'react'
import hero from '../assets/hero.png'

export function Layout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="relative min-h-dvh pb-[calc(5.5rem+env(safe-area-inset-bottom))]">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-surface/90 backdrop-blur-md">
        <div
          className="mx-auto max-w-lg px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(34,197,94,0.14) 0%, rgba(15,23,42,0.92) 75%), url(${hero})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="rounded-radius-lg bg-surface/90 p-4 backdrop-blur-sm">
            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
            {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-lg px-4 py-4">{children}</main>
    </div>
  )
}