import { AnimatePresence } from 'framer-motion'
import { lazy, Suspense, useCallback, useState } from 'react'
import { AppProvider } from './context/AppContext'
import { useApp } from './context/useApp'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { Layout } from './components/Layout'
import { BottomNav, type TabId } from './components/BottomNav'
import { GymTab } from './components/gym/GymTab'
import { SaludTab } from './components/salud/SaludTab'
import { FlashMessage } from './components/FlashMessage'
import { ErrorBoundary } from './components/ErrorBoundary'
import { OnboardingFlow } from './components/onboarding/OnboardingFlow'
import { PinGate } from './components/onboarding/PinGate'
import { TabPanel } from './components/motion/MotionPrimitives'
import { ErrorState, LoadingScreen } from './components/ui'
import { useKeyboardInset } from './hooks/useKeyboardInset'
import { isPinConfigured } from './lib/profilePin'

const StatsTab = lazy(() => import('./components/stats/StatsTab').then((m) => ({ default: m.StatsTab })))

const subtitles: Record<TabId, string> = {
  gym: 'Hoy: ejercicios, repeticiones y kilos.',
  salud: 'Hoy: cómo estás y el peso. Lo demás, si quieres.',
  stats: 'Series, sueño, proteína y carga. Solo si hay datos.',
}

const titles: Record<TabId, string> = {
  gym: 'Gimnasio',
  salud: 'Salud',
  stats: 'Estadísticas',
}

function Shell() {
  const [tab, setTab] = useState<TabId>('gym')
  const [sessionOpen, setSessionOpen] = useState(false)
  const [sessionDate, setSessionDate] = useState<string | null>(null)
  const [pinUnlocked, setPinUnlocked] = useState(false)
  const { data, ready, loadError, retryLoad, flash, clearFlash, completeOnboarding } = useApp()
  useKeyboardInset()

  const pinRequired = Boolean(data?.userProfile && isPinConfigured(data.userProfile))

  const dismissFlash = useCallback(() => clearFlash(), [clearFlash])

  if (!ready) {
    return <LoadingScreen />
  }

  if (loadError) {
    return <ErrorState title="No se pudieron cargar los datos" description={loadError} onRetry={retryLoad} />
  }

  if (!data?.userProfile?.onboardingComplete) {
    return <OnboardingFlow onComplete={(payload) => completeOnboarding(payload)} />
  }

  if (pinRequired && !pinUnlocked) {
    return <PinGate profile={data.userProfile} onUnlock={() => setPinUnlocked(true)} />
  }

  return (
    <>
      <FlashMessage
        message={flash?.message ?? null}
        tone={flash?.tone}
        undoLabel={flash?.undoLabel}
        onUndo={flash?.onUndo}
        onDismiss={dismissFlash}
      />
      <Layout
        title={
          tab === 'gym' && sessionOpen && sessionDate
            ? format(parseISO(sessionDate), 'EEE d MMM', { locale: es })
            : titles[tab]
        }
        subtitle={tab === 'gym' && sessionOpen ? undefined : subtitles[tab]}
        compact={tab === 'gym' && sessionOpen}
      >
        <AnimatePresence mode="wait">
          {tab === 'gym' && (
            <TabPanel key="gym" tabKey="gym">
              <GymTab
                onSessionOpen={(open, date) => {
                  setSessionOpen(open)
                  setSessionDate(open && date ? date : null)
                }}
              />
            </TabPanel>
          )}
          {tab === 'salud' && (
            <TabPanel key="salud" tabKey="salud">
              <SaludTab />
            </TabPanel>
          )}
          {tab === 'stats' && (
            <TabPanel key="stats" tabKey="stats">
              <Suspense fallback={<LoadingScreen label="Cargando estadísticas…" />}>
                <StatsTab />
              </Suspense>
            </TabPanel>
          )}
        </AnimatePresence>
      </Layout>
      <BottomNav
        active={tab}
        onChange={(next) => {
          setTab(next)
          if (next !== 'gym') setSessionOpen(false)
        }}
      />
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <Shell />
      </AppProvider>
    </ErrorBoundary>
  )
}