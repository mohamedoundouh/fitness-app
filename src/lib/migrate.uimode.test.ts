import { describe, expect, it } from 'vitest'
import { normalizeAppData } from './migrate'
import { createDefaultData } from './defaults'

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

describe('safeUserProfile uiMode', () => {
  it('omits uiMode when absent (checksum-stable)', () => {
    const next = normalizeAppData(withProfile({}))
    expect(next.userProfile).toBeDefined()
    expect('uiMode' in (next.userProfile as object)).toBe(false)
  })

  it('keeps valid uiMode values', () => {
    const expert = normalizeAppData(withProfile({ uiMode: 'expert' }))
    expect(expert.userProfile?.uiMode).toBe('expert')
    const simple = normalizeAppData(withProfile({ uiMode: 'simple' }))
    expect(simple.userProfile?.uiMode).toBe('simple')
  })

  it('strips invalid uiMode', () => {
    const next = normalizeAppData(withProfile({ uiMode: 'pro' as 'expert' }))
    expect(next.userProfile).toBeDefined()
    expect('uiMode' in (next.userProfile as object)).toBe(false)
  })
})