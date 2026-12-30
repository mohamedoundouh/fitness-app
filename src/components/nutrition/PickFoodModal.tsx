import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import {
  FOOD_CATALOG_ITEMS,
  FOOD_CATEGORY_LABEL,
  searchFoodCatalog,
  type FoodCatalogItem,
  type FoodCategory,
} from '../../lib/foodCatalog'
import { FilterChip, Input, Sheet } from '../ui'

const CATEGORIES = [...new Set(FOOD_CATALOG_ITEMS.map((i) => i.category))].sort((a, b) =>
  FOOD_CATEGORY_LABEL[a as FoodCategory].localeCompare(FOOD_CATEGORY_LABEL[b as FoodCategory], 'es'),
) as FoodCategory[]

export function PickFoodModal({
  onClose,
  onPick,
}: {
  onClose: () => void
  onPick: (item: FoodCatalogItem) => void
}) {
  const [q, setQ] = useState('')
  const [category, setCategory] = useState<FoodCategory | 'all'>('all')

  const filtered = useMemo(
    () => searchFoodCatalog(FOOD_CATALOG_ITEMS, q, category),
    [q, category],
  )

  return (
    <Sheet title="Catálogo de alimentos" onClose={onClose}>
      <p className="-mt-1 mb-3 text-xs text-slate-500">
        Valores orientativos por porción típica. El catálogo funciona sin internet.
      </p>
      <div className="sticky top-0 z-10 -mx-4 space-y-3 border-b border-slate-800 bg-surface-elevated px-4 pb-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden
          />
          <Input
            className="pl-10"
            placeholder="Buscar alimento…"
            aria-label="Buscar alimento"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
          />
        </div>
        <div
          className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Filtrar por categoría"
        >
          <FilterChip active={category === 'all'} onClick={() => setCategory('all')}>
            Todos
          </FilterChip>
          {CATEGORIES.map((c) => (
            <FilterChip key={c} active={category === c} onClick={() => setCategory(c)}>
              {FOOD_CATEGORY_LABEL[c]}
            </FilterChip>
          ))}
        </div>
      </div>

      <ul className="divide-y divide-slate-800">
        {filtered.map((item) => {
          const serving =
            item.servingLabel ?? `${item.defaultServingG} g`
          return (
            <li key={item.id}>
              <button
                type="button"
                className="flex w-full items-start justify-between gap-3 py-3 text-left transition-colors hover:bg-slate-800/40"
                onClick={() => onPick(item)}
              >
                <div className="min-w-0">
                  <p className="font-medium text-slate-100">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {serving} · {FOOD_CATEGORY_LABEL[item.category]}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-amber-200/90">
                  aprox.
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">Sin resultados. Prueba otra búsqueda.</p>
      ) : null}
    </Sheet>
  )
}