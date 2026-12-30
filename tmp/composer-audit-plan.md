# Composer audit plan — fitness-app

Auditoría de `main` (`4e4bad0`) + reconstrucción de captura de datos (pedido del usuario: qué pedir y cómo mostrarlo).

## Filosofía (cerrada en este ciclo)

| Contexto | Se pide | Cómo se muestra | No se pide hasta que…
|----------|---------|-----------------|------------------------|
| Gimnasio | ¿Entrenaste hoy? → ejercicio, reps, kg | Pregunta + CTA; bitácora `# / Reps / Kg` | Otra fecha; otro grupo en catálogo |
| Salud | ¿Cuánto pesas hoy? | HeroMetric kg | Grasa, kcal, macros, otra fecha (chips) |
| Stats | Nada: solo lectura | KPIs + gráficos con datos | Grasa/kcal/macros sin series |
| Catálogo | Nombre + grupo | 2 campos | Grupo personalizado |

## Inventario añadido
- `src/components/data-entry.tsx` — QuestionCard, HeroMetric, OptionalChip, CompactMetric, KpiStrip
- `src/lib/numbers.ts`, `chartPresence.ts`, `hooks/useKeyboardInset.ts`
- `src/context/app-context.ts`, `useApp.ts` (lint fast-refresh)

## Oleadas
1–6: hechas (design system, gym, salud, stats, edge, inspección).
7: reconstrucción de captura de datos (esta pasada).

## Verificación final
- tsc OK, lint 0 warnings, build OK (entrada 308 kB + StatsTab lazy 456 kB)
- Puppeteer 390×844 y 1280×800: preguntas visibles, macros ocultos por defecto, stats sin vacíos opcionales
- Placeholder de peso: «—» (no 0,0)

## Intocable
IndexedDB only, `DEFAULT_MUSCLE_GROUPS`, español, Recharts.
