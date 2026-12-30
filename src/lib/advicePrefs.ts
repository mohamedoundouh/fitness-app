import { todayIso } from './stats'
import type { AdviceItem } from './advice'

const STORAGE_KEY = 'fitness-advice-prefs-v1'

interface AdvicePrefs {
  /** advice id → ISO date until which it stays hidden (inclusive). */
  silencedUntil: Record<string, string>
}

function loadPrefs(): AdvicePrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { silencedUntil: {} }
    const parsed = JSON.parse(raw) as AdvicePrefs
    if (!parsed || typeof parsed !== 'object' || !parsed.silencedUntil) return { silencedUntil: {} }
    return { silencedUntil: { ...parsed.silencedUntil } }
  } catch {
    return { silencedUntil: {} }
  }
}

function savePrefs(prefs: AdvicePrefs): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
}

export function silenceAdviceForToday(adviceId: string, today = todayIso()): void {
  const prefs = loadPrefs()
  prefs.silencedUntil[adviceId] = today
  savePrefs(prefs)
}

export function filterSilencedAdvice(items: AdviceItem[], today = todayIso()): AdviceItem[] {
  const prefs = loadPrefs()
  return items.filter((item) => {
    const until = prefs.silencedUntil[item.id]
    if (!until) return true
    return until < today
  })
}