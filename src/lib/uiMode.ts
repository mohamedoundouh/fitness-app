import type { UserProfile } from './types'

export type UiMode = 'simple' | 'expert'

/** Comportamiento por defecto cuando `uiMode` no está guardado. */
export function effectiveUiMode(profile?: UserProfile): UiMode {
  return profile?.uiMode === 'expert' ? 'expert' : 'simple'
}

export function isExpertUi(profile?: UserProfile): boolean {
  return effectiveUiMode(profile) === 'expert'
}
