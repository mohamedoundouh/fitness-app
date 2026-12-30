/** Vibración breve al completar una serie, si el dispositivo lo permite. */
export function vibrateOnSetComplete(): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return
  try {
    navigator.vibrate(12)
  } catch {
    // ignorar
  }
}