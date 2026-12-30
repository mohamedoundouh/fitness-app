# Correcciones auditoría (P1–P2)

Resumen de cambios tras la auditoría del 30 dic 2026.

## P1 — Integridad de datos

| Tema | Cambio |
|------|--------|
| Peso canónico | `src/lib/metrics.ts`: último `healthLog` con peso por fecha; KPIs de Stats y consejos usan la misma fuente (no `Array.find` sin ordenar). |
| Agua | `waterMl` en DB; visualización unificada con `formatWaterShort` → «X vasos (Y L)». |
| Fecha en KPIs | `kpiHintWithDate`: si el dato no es de hoy, el hint muestra fecha corta es-ES. |
| Ejes Recharts | `src/lib/chartAxes.ts`: márgenes, `preserveStartEnd`, `tickMargin`, ticks numéricos `Intl` es-ES (gráfico proteína g/kg). |
| Demo / discrepancia | Sin datos de peso de demo en rutas de producción; el catálogo de ejercicios semilla en `defaults.ts` no incluye peso. |

## P1 — Copia de seguridad

- `src/lib/backup.ts` + `DataBackupSection.tsx` en Salud y Estadísticas.
- Documentado en `docs/check-in-y-consejos.md`.

## P2 — UX

- Chips: seleccionado sólido + `aria-pressed`; sin seleccionar borde outline (`FilterChip`, `ScaleChips`, `OptionalChip`).
- Botón secundario: borde y contraste ≥4,5:1.
- Sesión: cabecera compacta del layout con fecha; toolbar sin título duplicado.
- Consejos: «Silenciar hoy» + ventana «Esta semana: lun–dom».

## Verificación manual (sin Vitest en el proyecto)

1. `npm run build` — debe pasar.
2. **Peso:** anotar 81 kg hoy en Salud; Stats KPI «Peso» debe coincidir; perfil colapsable igual.
3. **Agua:** 8 vasos → Stats muestra `8 vasos (2 L)` (aprox.).
4. **Gráfico proteína:** con macros y peso, eje Y no solapa etiquetas del eje X (valores tipo `1,29` + `dic`).
5. **Export/import:** exportar JSON, borrar datos en otra sesión o editar IndexedDB, importar, confirmar recuentos y datos.
6. **Consejos:** «Silenciar hoy» oculta la tarjeta hasta mañana.

Commits referencian prioridades P1/P2 de la auditoría.