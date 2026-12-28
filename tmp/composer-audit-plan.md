# Composer audit plan — fitness-app

## Inventario (36 archivos en repo)

### src/
| Ruta | Rol |
|------|-----|
| App.tsx | Shell, tabs, loading básico |
| main.tsx | Mount |
| index.css | Tokens parciales (@theme) |
| context/AppContext.tsx | IndexedDB + mutaciones |
| lib/types.ts, storage.ts, defaults.ts, stats.ts, cn.ts | Dominio |
| components/ui.tsx | Card, Button, Input, EmptyState |
| components/Layout.tsx, BottomNav.tsx | Layout + safe-area parcial |
| components/gym/* | GymTab, SessionDetail, PickExerciseModal, ExerciseCatalog |
| components/salud/SaludTab.tsx | Salud |
| components/stats/StatsTab.tsx | Stats Recharts |

### PWA
vite.config.ts VitePWA, manifest es, theme #0f172a

### IndexedDB
storage.ts DB v1, merge con defaults al cargar — sin migración explícita

---

## Problemas detectados (oleada 1 — diagnóstico)

### Design system
- [x] Radios inconsistentes (xl/2xl); faltan primitives Loading, Error, ConfirmDialog, Toast, Sheet, Chip 44px
- [x] Sin tokens de radio 8/16/24 documentados en CSS
- [x] App loading: texto plano sin spinner

### Gimnasio
- [x] SessionDetail monolítico; sin ExerciseCard/SetRow
- [x] confirm() nativo en borrados (3 sitios)
- [x] PickExerciseModal: sin sticky groups, chips &lt;44px, UPPERCASE grupo vs title case
- [x] Botones icono trash ~32px touch
- [x] Modal sin backdrop dismiss ni focus trap

### Salud
- [x] confirm() en borrar
- [x] Sin feedback al guardar
- [x] inputMode solo parcial en gym, no en Salud Field

### Estadísticas
- [x] Sin selector 4s / 12s / 52s
- [x] ChartCard solo empty vs data; sin single_point / partial_data
- [x] Tooltips sin locale es-ES en label
- [x] Legend puede solapar BottomNav en móvil

### Edge / PWA / IndexedDB
- [x] loadAppData merge superficial (sessions/logs no saneados)
- [x] Header con imagen Unsplash externa (offline PWA)
- [x] pb-24 fijo; charts sin margen inferior extra

---

## Oleadas planificadas

| # | Oleada | Entregables |
|---|--------|-------------|
| 1 | Diagnóstico | Este archivo |
| 2 | Design system | index.css, ui.tsx ampliado, ConfirmDialog, Toast, Sheet, Spinner |
| 3 | Gimnasio | ExerciseCard, SetRow, SessionToolbar, PickExerciseModal refactor, ExerciseCatalog |
| 4 | Salud | ConfirmDialog, toast, inputMode, safe spacing |
| 5 | Stats | stats.ts ranges, StatsTab periodo, ChartCard estados |
| 6 | Edge | storage migrate, Layout sin CDN, keyboard, PWA meta |

## Ciclos de verificación
Tras cada oleada: , , actualizar este plan.

## Estado ciclo
- Baseline + final: build OK, lint OK (2 warnings only-export-components) registro tras npm ci


## Ciclo final (pasadas 1-2)
- Pasada 1: sin `confirm()`, sin Unsplash, IndexedDB normalize al cargar.
- Pasada 2: build/lint green; Playwright no en proyecto; computerUse no disponible (cuota modelo).
- Preview HTTP 200 en :4173.
