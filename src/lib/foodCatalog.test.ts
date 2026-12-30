import { describe, expect, it } from 'vitest'
import {
  FOOD_CATALOG_ITEMS,
  getFoodCatalogItem,
  macrosForFoodServing,
  quickMealFromCatalogItem,
  scaleMacrosFromPer100g,
  searchFoodCatalog,
} from './foodCatalog'

describe('searchFoodCatalog', () => {
  it('filters by query (case-insensitive)', () => {
    const hits = searchFoodCatalog(FOOD_CATALOG_ITEMS, 'plat')
    expect(hits.some((i) => i.id === 'platano')).toBe(true)
  })

  it('filters by category', () => {
    const hits = searchFoodCatalog(FOOD_CATALOG_ITEMS, '', 'pescado')
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.every((i) => i.category === 'pescado')).toBe(true)
  })

  it('returns empty when no match', () => {
    expect(searchFoodCatalog(FOOD_CATALOG_ITEMS, 'xyznotafood')).toHaveLength(0)
  })
})

describe('scaleMacrosFromPer100g', () => {
  it('scales macros linearly with grams', () => {
    const item = getFoodCatalogItem('platano')!
    const scaled = scaleMacrosFromPer100g(item.per100g, 200)
    expect(scaled!.calories).toBe(Math.round(item.per100g.kcal * 2))
    expect(scaled!.protein).toBeCloseTo(item.per100g.proteinG * 2, 1)
  })

  it('rejects invalid portion size', () => {
    expect(scaleMacrosFromPer100g(FOOD_CATALOG_ITEMS[0]!.per100g, 0)).toBeUndefined()
    expect(scaleMacrosFromPer100g(FOOD_CATALOG_ITEMS[0]!.per100g, 6000)).toBeUndefined()
  })
})

describe('macrosForFoodServing', () => {
  it('uses default serving when grams omitted', () => {
    const item = getFoodCatalogItem('huevo')!
    const a = macrosForFoodServing(item)
    const b = macrosForFoodServing(item, item.defaultServingG)
    expect(a).toEqual(b)
  })
})

describe('quickMealFromCatalogItem', () => {
  it('marks meal as approximate with rounded macros', () => {
    const meal = quickMealFromCatalogItem(getFoodCatalogItem('pechuga-pollo')!)
    expect(meal?.approximate).toBe(true)
    expect(meal!.calories).toBeGreaterThan(0)
    expect(meal!.name).toContain('Pechuga')
  })
})