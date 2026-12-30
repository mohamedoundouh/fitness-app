import catalogJson from '../data/foodCatalog.json'
import type { QuickMeal } from './types'

export type FoodCategory =
  | 'fruta'
  | 'verdura'
  | 'cereal'
  | 'carne'
  | 'pescado'
  | 'lacteo'
  | 'legumbre'
  | 'grasa'
  | 'snack'
  | 'bebida'
  | 'otro'

export interface FoodMacrosPer100g {
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
}

export interface FoodCatalogItem {
  id: string
  name: string
  category: FoodCategory
  per100g: FoodMacrosPer100g
  defaultServingG: number
  servingLabel?: string
}

export interface ScaledFoodMacros {
  grams: number
  calories: number
  protein: number
  carbs: number
  fat: number
}

export const FOOD_CATALOG_ITEMS: FoodCatalogItem[] = (catalogJson.items as FoodCatalogItem[]).slice()

export const FOOD_CATEGORY_LABEL: Record<FoodCategory, string> = {
  fruta: 'Fruta',
  verdura: 'Verdura',
  cereal: 'Cereales',
  carne: 'Carne',
  pescado: 'Pescado',
  lacteo: 'Lácteos',
  legumbre: 'Legumbres',
  grasa: 'Grasas',
  snack: 'Snacks',
  bebida: 'Bebidas',
  otro: 'Otros',
}

const catalogById = new Map(FOOD_CATALOG_ITEMS.map((item) => [item.id, item]))

export function getFoodCatalogItem(id: string): FoodCatalogItem | undefined {
  return catalogById.get(id)
}

/** Escala macros por porción a partir de valores por 100 g. */
export function scaleMacrosFromPer100g(
  per100g: FoodMacrosPer100g,
  grams: number,
): ScaledFoodMacros | undefined {
  if (!Number.isFinite(grams) || grams <= 0 || grams > 5000) return undefined
  const factor = grams / 100
  return {
    grams,
    calories: Math.round(per100g.kcal * factor),
    protein: roundMacro(per100g.proteinG * factor),
    carbs: roundMacro(per100g.carbsG * factor),
    fat: roundMacro(per100g.fatG * factor),
  }
}

function roundMacro(value: number): number {
  return Math.round(value * 10) / 10
}

export function macrosForFoodServing(
  item: FoodCatalogItem,
  grams: number = item.defaultServingG,
): ScaledFoodMacros | undefined {
  return scaleMacrosFromPer100g(item.per100g, grams)
}

function foldAccents(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
}

export function searchFoodCatalog(
  items: FoodCatalogItem[],
  query: string,
  category: FoodCategory | 'all' = 'all',
): FoodCatalogItem[] {
  const needle = foldAccents(query.trim())
  return items
    .filter((item) => (category === 'all' ? true : item.category === category))
    .filter((item) => {
      if (!needle) return true
      const label = foldAccents(FOOD_CATEGORY_LABEL[item.category])
      return foldAccents(item.name).includes(needle) || label.includes(needle)
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'es'))
}

export function quickMealFromCatalogItem(
  item: FoodCatalogItem,
  grams: number = item.defaultServingG,
): Omit<QuickMeal, 'id'> | undefined {
  const scaled = macrosForFoodServing(item, grams)
  if (!scaled) return undefined
  const portion =
    grams === item.defaultServingG && item.servingLabel
      ? item.servingLabel
      : `${Math.round(grams)} g`
  return {
    name: `${item.name} (${portion})`,
    calories: scaled.calories,
    protein: scaled.protein,
    carbs: scaled.carbs,
    fat: scaled.fat,
    approximate: true,
  }
}