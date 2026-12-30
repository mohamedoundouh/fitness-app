import { describe, expect, it } from 'vitest'
import { buildBackup, mergeImportedApp, parseBackupJson } from './backup'
import { createDefaultData } from './defaults'

describe('backup checksum', () => {
  it('round-trips export with valid checksum', async () => {
    const data = createDefaultData()
    const backup = await buildBackup(data)
    expect(backup.checksum).toMatch(/^[a-f0-9]{64}$/)
    const raw = JSON.stringify(backup)
    const parsed = await parseBackupJson(raw)
    expect(parsed.ok).toBe(true)
  })

  it('rejects tampered payload when checksum present', async () => {
    const backup = await buildBackup(createDefaultData())
    const tampered = { ...backup, app: { ...backup.app, exercises: [] } }
    const raw = JSON.stringify(tampered)
    const parsed = await parseBackupJson(raw)
    expect(parsed.ok).toBe(false)
    if (!parsed.ok) expect(parsed.error).toMatch(/checksum/i)
  })
})

describe('mergeImportedApp', () => {
  it('keeps local profile when backup lacks it and flag is true', () => {
    const current = createDefaultData()
    current.userProfile = {
      displayName: 'Test',
      goal: 'hipertrofia',
      experience: 'beginner',
      daysPerWeek: 3,
      avoidPatterns: [],
      preferredSplit: 'auto',
      onboardingComplete: true,
      createdAt: new Date().toISOString(),
    }
    const imported = createDefaultData()
    const merged = mergeImportedApp(imported, current, true)
    expect(merged.userProfile?.displayName).toBe('Test')
  })
})