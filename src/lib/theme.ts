import type { UserProfile } from './types'

export type ThemePreference = 'light' | 'dark' | 'system'

export type ResolvedColorTheme = 'light' | 'dark'

/** Valor mostrado en el selector cuando no hay preferencia guardada (comportamiento = oscuro). */
export function themePreferenceForUi(profile?: UserProfile): ThemePreference {
  return profile?.themePreference ?? 'dark'
}

/**
 * Tema efectivo en pantalla. Sin `themePreference` guardado se mantiene el aspecto oscuro histórico.
 */
export function resolveEffectiveColorTheme(
  pref: ThemePreference | undefined,
  systemPrefersDark: boolean,
): ResolvedColorTheme {
  if (pref === 'light') return 'light'
  if (pref === 'dark') return 'dark'
  if (pref === 'system') return systemPrefersDark ? 'dark' : 'light'
  return 'dark'
}

export function isValidThemePreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}