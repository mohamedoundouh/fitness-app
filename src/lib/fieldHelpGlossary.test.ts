import { describe, expect, it } from 'vitest'
import { FIELD_HELP_GLOSSARY } from './fieldHelpGlossary'

describe('FIELD_HELP_GLOSSARY', () => {
  it('defines all Lote A terms with title and body', () => {
    const keys = ['tdee', 'tmb', 'rpe', 'oneRm', 'navyBf', 'hrv', 'calorieGoal'] as const
    for (const key of keys) {
      const entry = FIELD_HELP_GLOSSARY[key]
      expect(entry.title.length).toBeGreaterThan(0)
      expect(entry.body.length).toBeGreaterThan(10)
    }
  })

  it('uses expected titles for acronyms', () => {
    expect(FIELD_HELP_GLOSSARY.tdee.title).toBe('TDEE')
    expect(FIELD_HELP_GLOSSARY.tmb.title).toBe('TMB')
    expect(FIELD_HELP_GLOSSARY.rpe.title).toContain('RPE')
    expect(FIELD_HELP_GLOSSARY.oneRm.title).toMatch(/1RM/)
    expect(FIELD_HELP_GLOSSARY.navyBf.title).toMatch(/Navy/)
    expect(FIELD_HELP_GLOSSARY.hrv.title).toBe('HRV')
  })
})