import { useEffect } from 'react'
import { useResolvedColorTheme } from '../hooks/useResolvedColorTheme'
import type { UserProfile } from '../lib/types'

export function ThemeSync({ userProfile }: { userProfile?: UserProfile }) {
  const resolved = useResolvedColorTheme(userProfile?.themePreference)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = resolved
    root.style.colorScheme = resolved
  }, [resolved])

  return null
}