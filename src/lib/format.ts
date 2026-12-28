export function titleCaseEs(text: string): string {
  if (!text.trim()) return text
  return text
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toLocaleUpperCase("es-ES") + word.slice(1).toLocaleLowerCase())
    .join(" ")
}

export function muscleGroupLabel(group: string): string {
  return titleCaseEs(group.replace(/-/g, " "))
}
