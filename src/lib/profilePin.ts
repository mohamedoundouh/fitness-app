const encoder = new TextEncoder()

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary)
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i)
  return out
}

export function createPinSalt(): string {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  return toBase64(salt)
}

export async function hashPin(pin: string, saltBase64: string): Promise<string> {
  const salt = fromBase64(saltBase64)
  const keyMaterial = await crypto.subtle.importKey('raw', encoder.encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: 120_000, hash: 'SHA-256' },
    keyMaterial,
    256,
  )
  return toBase64(new Uint8Array(bits))
}

export async function verifyPin(pin: string, saltBase64: string, expectedHash: string): Promise<boolean> {
  if (!pin || pin.length < 4) return false
  const computed = await hashPin(pin, saltBase64)
  return computed === expectedHash
}

export function isPinConfigured(profile: { pinHash?: string; pinSalt?: string } | undefined): boolean {
  return Boolean(profile?.pinHash && profile?.pinSalt)
}