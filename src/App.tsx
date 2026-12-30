import { AnimatePresence } from 'framer-motion'
import { lazy, Suspense, useCallback, useState } from 'react'
import { AppProvider } from './context/AppContext'
import { useApp } from './context/useApp'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { Layout } from './components/Layout'
import { BottomNav, type TabId, type TabNavigate } from './components/BottomNav'
import { GymTab } from './components/gym/GymTab'
import { HomeTab } from './components/home/HomeTab'
import { NutritionTab } from './components/nutrition/NutritionTab'
import { SaludTab } from './components/salud/SaludTab'
import { FlashMessage } from './components/FlashMessage'
import { ErrorBoundary } from './components/ErrorBoundary'
import { OnboardingFlow } from './components/onboarding/OnboardingFlow'
import { PinGate } from './components/onboarding/PinGate'
import { TabPanel } from './components/motion/MotionPrimitives'
import { ErrorState, LoadingScreen } from './components/ui'
import { useKeyboardInset } from './hooks/useKeyboardInset'
import { isPinConfigured } from './lib/profilePin'
import { ThemeSync } from './components/ThemeSync'

const StatsTab = lazy(() => import('./components/stats/StatsTab').then((m) => ({ default: m.StatsTab })))

const subtitles: Record<TabId, string> = {
  home: 'Tu día: racha, hábitos y acceso rápido.',
  gym: 'Ejercicios, repeticiones y kilos.',
  nutrition: 'TMB/TDEE, comidas rápidas, suplementos y agua de hoy.',
  salud: 'Cómo estás y el peso. Lo demás, si quieres.',
  stats: 'Series, sueño, proteína y carga. Solo si hay datos.',
}

const titles: Record<TabId, string> = {
  home: 'Hoy',
  gym: 'Entreno',
  nutrition: 'Nutrición',
  salud: 'Salud',
  stats: 'Progreso',
}

function Shell() {
  const [tab, setTab] = useState<TabId>('home')
  const [sessionOpen, setSessionOpen] = useState(false)
  const [sessionDate, setSessionDate] = useState<string | null>(null)
  const [pinUnlocked, setPinUnlocked] = useState(false)
  const { data, ready, loadError, retryLoad, flash, clearFlash, completeOnboarding } = useApp()
  useKeyboardInset()

  const pinRequired = Boolean(data?.userProfile && isPinConfigured(data.userProfile))

  const dismissFlash = useCallback(() => clearFlash(), [clearFlash])

  const goTab = useCallback<TabNavigate>((next, options) => {
    setTab(next)
    if (next !== 'gym') setSessionOpen(false)
    const scrollToId = options?.scrollToId
    if (scrollToId) {
      window.requestAnimationFrame(() => {
        window.setTimeout(() => {
          const el = document.getElementById(scrollToId)
          if (!el) return
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
          el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
        }, 80)
      })
    }
  }, [])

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

  const headerTitle =
    tab === 'gym' && sessionOpen && sessionDate
      ? format(parseISO(sessionDate), 'EEE d MMM', { locale: es })
      : titles[tab]

  const headerSubtitle = tab === 'gym' && sessionOpen ? undefined : subtitles[tab]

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
        title={headerTitle}
        subtitle={headerSubtitle}
        compact={tab === 'gym' && sessionOpen}
        variant={tab === 'home' ? 'dashboard' : 'default'}
      >
        <AnimatePresence mode="wait">
          {tab === 'home' && (
            <TabPanel key="home" tabKey="home">
              <HomeTab onNavigate={goTab} />
            </TabPanel>
          )}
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
          {tab === 'nutrition' && (
            <TabPanel key="nutrition" tabKey="nutrition">
              <NutritionTab onGoSalud={() => goTab('salud')} />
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
      <BottomNav active={tab} onChange={goTab} />
    </>
  )
}

function ThemedApp() {
  const { data } = useApp()
  return (
    <>
      <ThemeSync userProfile={data?.userProfile} />
      <Shell />
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <ThemedApp />
      </AppProvider>
    </ErrorBoundary>
  )
}