# Auditoría — verificación por lotes

## LOTE 1 — KPIs, gráfico g/kg y tests

**Archivos**
- `src/components/salud/SaludTab.tsx` — `KpiStrip` con `kpiHintWithDate` (peso, ánimo, agua, sueño, grasa).
- `src/lib/chartAxes.ts` — `chartYAxisDecimalProps` (eje más ancho + `tickFormatter`).
- `src/components/stats/StatsTab.tsx` — gráfico proteína g/kg usa `chartYAxisDecimalProps`.
- `src/lib/metrics.ts` — `latestHealthLogWith`.
- Tests: `src/lib/metrics.test.ts`, `numbers.test.ts`, `chartAxes.test.ts`.
- `package.json`, `vite.config.ts` — Vitest (`npm run test`).

**Móvil**
1. Salud: con peso/check-in de días anteriores, tarjetas KPI muestran fecha corta bajo el valor (no «último» a secas).
2. Stats: KPIs de ánimo/agua/proteína igual; gráfico g/kg sin ticks del eje Y solapados.
3. `npm run test` y `npm run build` en verde.

---

## LOTE 2 — Backup checksum y privacidad

**Archivos**
- `src/lib/backup.ts` — `checksum` SHA-256 inline, `mergeImportedApp`, validación en import (async).
- `src/components/DataBackupSection.tsx` — texto con `BACKUP_SCHEMA_VERSION`; `id="data-backup-section"`.
- `src/components/salud/SaludTab.tsx` — tarjeta Privacidad + enlace a exportar.
- `src/lib/backup.test.ts` — round-trip y rechazo si checksum no cuadra.

**Móvil**
1. Exportar JSON: archivo incluye `checksum` y `schemaVersion` 4.
2. Importar el mismo archivo: confirmación y éxito.
3. Editar manualmente `app` en el JSON: import muestra error de integridad.
4. Salud → Privacidad → «Ir a exportar copia» hace scroll a copia de seguridad.

---

## LOTE 3 — Sesión de gimnasio y catálogo

**Archivos**
- `src/components/gym/RestTimerBar.tsx`, `SessionToolbar.tsx`, `SessionDetail.tsx` — descanso 90 s (saltar).
- `src/components/gym/SetRow.tsx` — swipe izquierda elimina; `src/context/*` — `showFlashUndo`, `restoreSet`.
- `src/components/FlashMessage.tsx`, `App.tsx` — botón Deshacer.
- `src/lib/haptics.ts` — vibración opcional al registrar serie.
- `src/components/gym/SessionFeel.tsx` — slider RPE 5–9 + chips.
- `src/components/gym/ExerciseCatalog.tsx` — botón grupo custom con mejor contraste (`secondary`).
- `src/components/ui.tsx` — `NumericInput.onCommit`.

**Móvil**
1. Gimnasio → sesión → tras blur en reps/kg o «Otra serie», barra «Descanso Ns» en toolbar; Saltar la quita.
2. Deslizar serie a la izquierda: toast «Serie eliminada» con Deshacer.
3. Al pie, slider RPE y chips; «Quitar RPE» limpia.
4. Catálogo → «+ Otro grupo muscular» legible (fondo secundario).