# Check-in diario y consejos

App local (IndexedDB `fitness-mo`, **DB_VERSION 4**). Migración aditiva: `checkIns`, `rpe` en sesiones, suplementos y campos de recuperación; no se borra peso, macros ni entrenos. **Lote A:** glosario contextual (`FieldHelp`), atajo a copia desde Hoy, y `userProfile.uiMode` (`simple` | `expert`, por defecto simple si no está guardado).

## Qué se pide, dónde y cómo se guarda

Todo es **opcional**. Un toque guarda el check-in; no hay formulario largo.

### Salud — check-in (pregunta: ¿cómo te sientes hoy?)

| Dato | UI | Campo IndexedDB |
|------|----|-----------------|
| Ánimo 1–5 | chips (pregunta primaria) | `checkIns[].mood` |
| Sueño horas + calidad 1–5 | chip «Sueño» | `sleepHours`, `sleepQuality` |
| Agua (vasos 250 ml o litros) | chip «Agua» | `waterMl` |
| Actividad / pasos | chip «Actividad» | `activityLevel`, `steps` |
| Energía / estrés 1–5 | chips | `energy`, `stress` |
| Medidas (cintura + pecho/cadera/cuello/muslo) | chip «Medidas» | `measures.*Cm` |
| Descanso / agujetas por grupo | chip «Molestias» | `restDay`, `soreGroups[]` |

Peso, grasa, calorías y macros siguen en `healthLogs` (pregunta primaria: peso; extras por chips).

### Gimnasio

| Dato | UI | Campo |
|------|----|-------|
| Cómo se sintió (RPE 5–9, 1 tap) | chips al final de la sesión | `sessions[].rpe` |

### Stats

KPIs y gráficos **solo si hay datos** (empty / un punto / parcial): peso, series/semana por músculo, frecuencia, volumen, sueño, ánimo/energía/estrés, agua, pasos, cintura, proteína g/kg.

## Consejos (no médicos)

Tarjetas cortas con disclaimer. Lógica y umbrales en `src/lib/advice.ts`:

- **Series/semana por músculo ~10–20:** Schoenfeld 2017–18 / IUSCA 2021 (rango, no objetivo fijo).
- **Frecuencia 2–3 d/grupo:** ACSM 2011; con volumen igualado la frecuencia importa menos (Schoenfeld 2019).
- **3 ejercicios del mismo músculo:** si son el mismo patrón, redundancia (Kassiano 2022); 2 distintos suelen cubrir mejor.
- **Huecos de la semana:** empuje / jalón / pierna — sugiere el patrón que falta, sin números mágicos.
- **Sueño ≥7 h:** Mayo Clinic; NSCA 7–9 h.
- **Proteína ~1,4–2,0 g/kg:** ISSN 2017 (1,6–2,2 si se busca hipertrofia, ISSN 2026).
- **Carga estancada:** ACSM/NSCA, sobrecarga progresiva.

Botones accionables abren el picker de ejercicios filtrado por el grupo sugerido.

**Silenciar hoy** oculta una tarjeta hasta el día siguiente (`localStorage`). Los consejos de semana muestran la ventana lun–dom debajo del listado.

## Copia de seguridad (JSON)

En **Salud** (al final) y **Estadísticas** (pie de página):

1. **Exportar JSON** — descarga `fitness-backup-AAAA-MM-DD.json` con `schemaVersion: 4`, `checksum` y todos los datos (`sessions`, `healthLogs`, `checkIns`, catálogo, perfil).
2. **Importar JSON** — selector de archivo, validación de esquema (v2–v4), vista previa de recuentos y **ConfirmDialog** antes de sobrescribir IndexedDB.
3. **Hoy** — acceso rápido «Copia de seguridad» abre Salud y hace scroll a `#data-backup-section` (misma sección que en Progreso).

La agua se guarda siempre en mililitros (`waterMl`); en pantalla se muestra como `X vasos (Y L)` (vaso = 250 ml).
