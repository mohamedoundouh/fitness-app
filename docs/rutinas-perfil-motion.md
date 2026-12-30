# Rutinas, perfil local y motion (Fitness PWA)

Implementación alineada con `docs/investigacion-rutinas-y-ejercicios.md` (especificación de investigación en el Agent Store del proyecto).

## Perfil y “sign in” sin backend

- **Onboarding** bloquea la app hasta completar: nombre, objetivo, experiencia, días/semana, patrones a evitar (opcional) y PIN opcional (4–8 dígitos, solo IndexedDB).
- **PIN**: hash PBKDF2 en el dispositivo; no hay peticiones de red ni OAuth simulado.
- **OAuth real** (Google/Apple, etc.) requiere backend: esta PWA solo persiste `userProfile` y `routinePrefs` en el blob `kv` (IndexedDB **v4**).
- Edición posterior en **Salud → Perfil** (`UserProfileSection`).

### Campos de perfil (matriz spec §5)

| Campo | Persistencia | Efecto en producto |
|-------|--------------|-------------------|
| `goal` (`hipertrofia`, `fuerza`, `perdida_grasa`, `salud`) | `userProfile.goal` | Landmarks de volumen, copy RIR, plantilla por defecto |
| `experience` | `userProfile.experience` | Evita PPL 6 días en principiante; plantilla sugerida |
| `daysPerWeek` (2–6) | `userProfile.daysPerWeek` | `suggestTemplateId()` y regla `template-suggest` |
| `avoidPatterns` | `userProfile.avoidPatterns` | Reglas `substitute-injury-*`, filtro al cargar rutina |
| `avoidMuscleGroups` | reservado en modelo | Sin UI completa aún; motor listo en `pickExercisesForDay` |
| `preferredSplit` | `auto` por defecto | Suprime falsos positivos `session-pattern-*` cuando el día de plantilla tiene `intent` push/pull/legs |
| Check-in `restDay` / `soreGroups` | sin cambio | Prioridad recovery en `advice.ts` |

## Rutinas (6 plantillas §4)

Definidas en `src/lib/routineEngine.ts`:

1. `full_body_hypertrophy` — Base hipertrofia cuerpo completo (3 días)
2. `upper_lower_hypertrophy` — Torso/pierna (4 días)
3. `ppl_hypertrophy` — Empuje/jalón/pierna ×2 (6 días)
4. `strength_3day` — Fuerza básica 3 días
5. `health_acsm` — Salud mínimo efectivo (2 sesiones tipo)
6. `fat_loss_upper_lower` — Definición upper/lower moderado (4 días)

**UI:** sección **Rutinas** en Gimnasio → elegir plantilla → plan semanal → tocar día → sesión con ejercicios sugeridos del catálogo (`startRoutineDay`).

## Motor de consejos ampliado

`src/lib/advice.ts` + `adviceStems.ts` + `volumeFractions.ts`:

- Reglas de la tabla §3 (IDs estables para “Silenciar hoy”), incluyendo:
  - `profile-no-goal`, huecos `week-gap-*`, `week-low-*-health`, `week-freq-*`, `week-since-*`
  - `session-redundant-*`, `session-only-isolation-*`, `session-rpe-high` / `session-rpe-low`
  - `substitute-injury-hinge`, `template-suggest`, `routine-today`
- **RPE de sesión** (`GymSession.rpe`) alimenta consejos RIR.
- **Series fraccionales** opcionales para hipertrofia/déficit (press → tríceps/hombros, etc.) en mensajes de volumen bajo.
- Consejos de **gym home** usan `userProfile` + `routinePrefs`; stats hasta 4 tarjetas.

## Motion (`framer-motion`)

- Tabs: cross-fade `TabPanel`, indicador en `BottomNav` (`layoutId`, desactivado con `prefers-reduced-motion`).
- Consejos: entrada/salida en `AdviceCard` (opacity/translateY; collapse suave al silenciar).
- Sheets (`ui.tsx`): backdrop + panel desde abajo (~200 ms).
- Helpers en `src/hooks/useReducedMotion.ts` y `src/components/motion/MotionPrimitives.tsx`.

## Migración y copias de seguridad

- IndexedDB `DB_VERSION = 4`.
- Backup `schemaVersion = 4` (compatibilidad lectura 2–3).
- Plantillas legacy (`hipertrofia`, `fuerza`, …) se normalizan a los nuevos IDs en `migrate.ts`.

## Lote A — contrato UI

- **`FieldHelp`:** glosario para TDEE, TMB, RPE, 1RM/e1RM, grasa Navy y HRV (popover accesible, `prefers-reduced-motion`).
- **`userProfile.uiMode`:** `'simple'` | `'expert'`, opcional. Si falta en datos normalizados, la app se comporta como **simple**; `migrate.ts` no inyecta valor por defecto (importación de backups antiguos sin cambiar checksum).
- **Modo simple:** sin slider RPE, sin bloque de suplementos en Nutrición, sin chip Medidas/Navy ni KPI Navy, sin FC/HRV avanzado en registro de Salud.
- **Hoy → copia:** `goTab('salud', { scrollToId: 'data-backup-section' })`.

## Desarrollo

```bash
npm run build
npm run lint
```