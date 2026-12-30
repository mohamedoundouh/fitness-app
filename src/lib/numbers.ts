export function parseLocaleNumber(raw: string): number | undefined {
  const trimmed = raw.trim().replace(/\s/g, '').replace(',', '.')
  if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') return undefined
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : undefined
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function roundTo(n: number, decimals: number): number {
  const f = 10 ** decimals
  return Math.round(n * f) / f
}

export function formatKg(n: number): string {
  return n.toLocaleString('es-ES', { maximumFractionDigits: 2 })
}

export function formatVolume(n: number): string {
  return `${Math.round(n).toLocaleString('es-ES')} kg`
}

export function bmiValue(weightKg: number | undefined, heightCm: number): number | undefined {
  if (weightKg == null || weightKg <= 0 || heightCm < 100) return undefined
  const m = heightCm / 100
  const bmi = weightKg / (m * m)
  return Number.isFinite(bmi) ? bmi : undefined
}

export function formatBmi(weightKg: number | undefined, heightCm: number): string | null {
  const bmi = bmiValue(weightKg, heightCm)
  if (bmi == null) return null
  return bmi.toLocaleString('es-ES', { maximumFractionDigits: 1 })
}
