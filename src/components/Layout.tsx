import type { ReactNode } from 'react'

export function Layout({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="relative min-h-dvh pb-24">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-surface/90 backdrop-blur-md">
        <div
          className="mx-auto max-w-lg px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))]"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(34,197,94,0.12) 0%, transparent 70%), url(https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="rounded-2xl bg-surface/85 p-4 backdrop-blur-sm">
            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
            {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-lg px-4 py-4">{children}</main>
    </div>
  )
}