/** Formato título en español (primera letra de cada palabra en mayúscula). */
export function titleCaseEs(value: string): string {
  return value
    .toLocaleLowerCase('es-ES')
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toLocaleUpperCase('es-ES') + word.slice(1))
    .join(' ')
}

const axisDateFmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' })
const displayDateFmt = new Intl.DateTimeFormat('es-ES', {
  weekday: 'long',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export function formatAxisDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return axisDateFmt.format(new Date(y!, m! - 1, d!))
}

export function formatAxisDateFromWeekStart(weekStart: Date): string {
  return axisDateFmt.format(weekStart)
}

export function formatDisplayDateIntl(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return displayDateFmt.format(new Date(y!, m! - 1, d!))
}