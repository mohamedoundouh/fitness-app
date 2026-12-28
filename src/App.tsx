import { useCallback, useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { Layout } from './components/Layout'
import { BottomNav, type TabId } from './components/BottomNav'
import { GymTab } from './components/gym/GymTab'
import { SaludTab } from './components/salud/SaludTab'
import { StatsTab } from './components/stats/StatsTab'
import { FlashMessage } from './components/FlashMessage'
import { LoadingScreen } from './components/ui'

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
  const { ready, flash, clearFlash } = useApp()

  const dismissFlash = useCallback(() => clearFlash(), [clearFlash])

  if (!ready) {
    return <LoadingScreen />
  }

  return (
    <>
      <FlashMessage message={flash} onDismiss={dismissFlash} />
      <Layout title={titles[tab]} subtitle={subtitles[tab]}>
        {tab === 'gym' && <GymTab />}
        {tab === 'salud' && <SaludTab />}
        {tab === 'stats' && <StatsTab />}
      </Layout>
      <BottomNav active={tab} onChange={setTab} />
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