# Informe final de refactor — fitness-app

## Resumen
Segunda pasada sobre `main` (`4e4bad0`) más reconstrucción de **qué datos se piden y cómo se informan**. IndexedDB only, grupos musculares por defecto, español, Recharts.

Filosofía de datos (Gimnasio, Salud, Estadísticas, catálogo):

1. Una pregunta principal por pantalla.
2. Lo opcional no ocupa sitio hasta que se pide (`+ Grasa`, `+ Macros`, `+ Otro grupo`).
3. El componente de entrada coincide con el dato: peso grande, series como bitácora (reps / kg), stats solo con curvas que existen.
4. No re-preguntar lo que ya sabemos (última sesión copia reps/kg; el peso de hoy se reabre).

## Cambios por módulo

### Design system
- Tokens 8/16/24, `focus-visible`, `prefers-reduced-motion`, skip-link 44 px, teclado iOS (`--keyboard-inset`).
- `NumericInput` (coma decimal, `inputMode`, sin `type=number`).
- `Sheet`: Escape, trampa de foco, swipe, `useId`, capa z para confirmaciones.
- Primitivas de captura: `QuestionCard`, `HeroMetric`, `OptionalChip`, `CompactMetric`, `KpiStrip` en `src/components/data-entry.tsx`.
- Flash ok/error, `ErrorBoundary`, IndexedDB con error de carga.

### Gimnasio
- Pregunta: **¿Entrenaste hoy?** CTA primario; otra fecha oculta.
- Log de series: una fila `# · Reps · Kg · borrar`. Nada de formularios anidados ni copy por serie.
- «Otra serie» copia la anterior. Al añadir un ejercicio se **siembran las series de la última vez**.
- Toolbar sticky con volumen; eliminar sesión solo si hay ejercicios (menú ⋮).
- Catálogo: nombre + grupo; «Otro grupo» bajo demanda. Búsqueda y cabeceras sticky.

### Salud
- Pregunta: **¿Cuánto pesas hoy?** Un número grande (kg).
- Chips: Grasa %, Calorías, Macros, Otra fecha.
- Perfil (altura / grasa base / IMC) colapsado en una línea.
- Validación con flash de error. Historial con resumen solo de lo anotado.

### Estadísticas
- Pregunta: **¿Cómo vas?** KPIs de peso, entrenos y volumen.
- Rangos 4 / 12 / 52 semanas.
- Gráficos de peso y gym si hay datos; grasa / calorías / macros **no se pintan vacíos**.
- Recharts en chunk aparte (`StatsTab` lazy).

### Datos / PWA
- `normalizeAppData`: fusiona fechas duplicadas, reinyecta grupos por defecto, no resetea un catálogo vacío a seeds.
- IndexedDB `DB_VERSION` 2 (mismo store `kv`).
- Iconos y manifest con `%BASE_URL%` / `VITE_BASE_PATH` para GitHub Pages.
- Sin fuente Inter remota.

## Verificación
| Paso | Resultado |
|------|-----------|
| `npx tsc --noEmit` | OK |
| `npm run lint` (oxlint) | OK (0 warnings) |
| `npm run build` | OK. JS principal ~308 kB; `StatsTab` ~456 kB. Sin aviso >500 kB en el chunk de entrada |
| Puppeteer 390×844 y 1280×800 | Gimnasio / Salud / Estadísticas: sin overflow horizontal, consola limpia, chips opcionales, log reps/kg, KPIs |
| Preview | `http://127.0.0.1:4173` → HTTP 200 |
| Pages (`VITE_BASE_PATH=/fitness-app/`) | `favicon` y `start_url` bajo `/fitness-app/` |

## Hallazgos visuales
- Salud ya no muestra 6 campos a la vez; el peso vacío usa «—», no 0,0.
- BottomNav tapaba el botón Guardar: padding inferior ~7.5 rem + inset de teclado.
- Stats dejaba tres tarjetas «opcional» vacías; ahora solo hay curvas con datos.
- Confirmación nativa y Unsplash: ya no están (ciclo previo).

## Pendientes reales
- Playwright no está en el repo; la regresión 390×844 / 1280×800 se hizo con Puppeteer en Chrome.
- El chunk de Recharts sigue siendo grande; está diferido hasta abrir Estadísticas.
- Fecha nativa del `<input type="date">` sigue el locale del navegador (puede verse MM/DD en Chrome en-US).
