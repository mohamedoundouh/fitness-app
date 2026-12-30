export function exerciseStem(name: string): string {
  const n = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  if (/\bpress\b/.test(n) || n.includes('banca') || n.includes('militar')) return 'press'
  if (n.includes('remo') || n.includes('dominada') || n.includes('jalon') || n.includes('pull')) return 'pull'
  if (n.includes('curl')) return 'curl'
  if (n.includes('sentadilla') || n.includes('squat') || n.includes('prensa')) return 'squat'
  if (n.includes('peso muerto') || n.includes('deadlift') || n.includes('rdl') || n.includes('rumano')) return 'hinge'
  if (n.includes('hip thrust') || n.includes('puente')) return 'bridge'
  if (n.includes('frances') || n.includes('extension') || n.includes('fondos') || n.includes('kick')) return 'isolation'
  if (n.includes('apertura') || n.includes('crucero') || n.includes('fly')) return 'fly'
  if (n.includes('plancha') || n.includes('crunch') || n.includes('abdominal')) return 'core'
  return n.split(/\s+/)[0] ?? n
}

export function isIsolationStem(stem: string): boolean {
  return stem === 'curl' || stem === 'isolation' || stem === 'fly' || stem === 'core'
}