import { useEffect, useMemo, useState } from 'react'
import { resolveEffectiveColorTheme, type ResolvedColorTheme, type ThemePreference } from '../lib/theme'

function readSystemPrefersDark(): boolean {
  if (typeof window === 'undefined') return true
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function useResolvedColorTheme(preference?: ThemePreference): ResolvedColorTheme {
  const [systemPrefersDark, setSystemPrefersDark] = useState(readSystemPrefersDark)

  useEffect(() => {
    if (preference !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystemPrefersDark(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [preference])

  return useMemo(
    () => resolveEffectiveColorTheme(preference, systemPrefersDark),
    [preference, systemPrefersDark],
  )
}