import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { Layout } from './components/Layout'
import { BottomNav, type TabId } from './components/BottomNav'
import { GymTab } from './components/gym/GymTab'
import { SaludTab } from './components/salud/SaludTab'
import { StatsTab } from './components/stats/StatsTab'

const subtitles: Record<TabId, string> = {
  gym: 'Registra entrenos, ejercicios y series.',
  salud: 'Peso, composición y nutrición diaria.',
  stats: 'Tendencias de peso, volumen y macros.',
}

const titles: Record<TabId, string> = {
  gym: 'Gimnasio',
  salud: 'Salud',
  stats: 'Estadísticas',
}

function Shell() {
  const [tab, setTab] = useState<TabId>('gym')
  const [gymSessionOpen, setGymSessionOpen] = useState(false)
  const { ready } = useApp()

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-slate-400">Cargando tus datos…</div>
    )
  }

  const layoutVariant = tab === 'gym' && gymSessionOpen ? 'compact' : 'default'

  return (
    <>
      <Layout title={titles[tab]} subtitle={subtitles[tab]} variant={layoutVariant}>
        {tab === 'gym' && <GymTab onSessionViewChange={setGymSessionOpen} />}
        {tab === 'salud' && <SaludTab />}
        {tab === 'stats' && <StatsTab />}
      </Layout>
      <BottomNav
        active={tab}
        onChange={(t) => {
          setTab(t)
          if (t !== 'gym') setGymSessionOpen(false)
        }}
      />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  )
}