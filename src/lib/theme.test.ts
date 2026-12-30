import { describe, expect, it } from 'vitest'
import { normalizeAppData } from './migrate'
import { createDefaultData } from './defaults'
import {
  resolveEffectiveColorTheme,
  themePreferenceForUi,
  isValidThemePreference,
} from './theme'

describe('resolveEffectiveColorTheme', () => {
  it('defaults to dark when preference is absent', () => {
    expect(resolveEffectiveColorTheme(undefined, false)).toBe('dark')
    expect(resolveEffectiveColorTheme(undefined, true)).toBe('dark')
  })

  it('honours explicit light and dark', () => {
    expect(resolveEffectiveColorTheme('light', true)).toBe('light')
    expect(resolveEffectiveColorTheme('dark', false)).toBe('dark')
  })

  it('follows system when preference is system', () => {
    expect(resolveEffectiveColorTheme('system', true)).toBe('dark')
    expect(resolveEffectiveColorTheme('system', false)).toBe('light')
  })
})

describe('themePreferenceForUi', () => {
  it('shows dark in UI when unset (matches legacy default)', () => {
    expect(themePreferenceForUi(undefined)).toBe('dark')
  })
})

describe('isValidThemePreference', () => {
  it('accepts known values only', () => {
    expect(isValidThemePreference('light')).toBe(true)
    expect(isValidThemePreference('system')).toBe(true)
    expect(isValidThemePreference('auto')).toBe(false)
  })
})

function withProfile(extra: Record<string, unknown>) {
  const data = createDefaultData()
  data.userProfile = {
    displayName: 'Test User',
    goal: 'hipertrofia',
    onboardingComplete: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...extra,
  }
  return data
}

describe('safeUserProfile themePreference', () => {
  it('omits themePreference when absent (checksum-stable)', () => {
    const next = normalizeAppData(withProfile({}))
    expect(next.userProfile).toBeDefined()
    expect('themePreference' in (next.userProfile as object)).toBe(false)
  })

  it('keeps valid themePreference values', () => {
    const light = normalizeAppData(withProfile({ themePreference: 'light' }))
    expect(light.userProfile?.themePreference).toBe('light')
    const system = normalizeAppData(withProfile({ themePreference: 'system' }))
    expect(system.userProfile?.themePreference).toBe('system')
  })

  it('strips invalid themePreference', () => {
    const next = normalizeAppData(withProfile({ themePreference: 'midnight' }))
    expect(next.userProfile).toBeDefined()
    expect('themePreference' in (next.userProfile as object)).toBe(false)
  })
})