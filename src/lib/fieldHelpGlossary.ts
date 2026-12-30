/** Claves del glosario contextual (FieldHelp). */
export type FieldHelpTerm = 'tdee' | 'tmb' | 'rpe' | 'oneRm' | 'navyBf' | 'hrv' | 'calorieGoal'

export interface FieldHelpEntry {
  title: string
  body: string
}

export const FIELD_HELP_GLOSSARY: Record<FieldHelpTerm, FieldHelpEntry> = {
  tdee: {
    title: 'TDEE',
    body: 'Gasto energético diario total: calorías que quemas en un día incluyendo actividad. Aquí se estima a partir de tu TMB y el nivel de actividad del check-in.',
  },
  tmb: {
    title: 'TMB',
    body: 'Tasa metabólica basal (Mifflin–St Jeor): calorías que gastarías en reposo. Requiere sexo, edad, peso y talla.',
  },
  rpe: {
    title: 'RPE',
    body: 'Esfuerzo percibido (escala 1–10). En sesión usamos 5–9 como guía rápida: cómo de duro se sintió el entrenamiento, no una lectura clínica.',
  },
  oneRm: {
    title: '1RM / e1RM',
    body: '1RM = una repetición máxima con buena técnica. e1RM = estimación a partir de peso y reps (fórmula de Epley). Sirve para comparar series sin probar un máximo real.',
  },
  navyBf: {
    title: 'Grasa Navy',
    body: 'Estimación de grasa corporal con el método US Navy (circunferencias de cintura, cuello y, en mujer, cadera). Orientativa; no sustituye medición profesional.',
  },
  hrv: {
    title: 'HRV',
    body: 'Variabilidad de la frecuencia cardíaca (ms). Suele bajar con estrés o fatiga acumulada y subir con buena recuperación. Los valores varían entre personas; úsalo como tendencia, no diagnóstico.',
  },
  calorieGoal: {
    title: 'Objetivo calórico',
    body: 'A partir de la TMB (Mifflin–St Jeor), multiplicamos por tu actividad (TDEE) y ajustamos según objetivo: pérdida de grasa ~15 % menos, hipertrofia/fuerza ~5 % más, salud ~mantenimiento. Las macros usan proteína g/kg y ~27,5 % de kcal en grasa; el resto a carbohidratos.',
  },
}
