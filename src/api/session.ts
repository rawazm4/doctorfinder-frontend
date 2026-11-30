import type { Role, Tokens } from './types'

// Kept in localStorage so a page reload stays logged in.
const KEY = 'df.tokens'
const listeners = new Set<() => void>()

let raw: string | null = read()
let tokens: Tokens | null = parse(raw)

function read() {
  try { return localStorage.getItem(KEY) } catch { return null }
}
function parse(value: string | null): Tokens | null {
  try {
    const t = value ? JSON.parse(value) : null
    return t && typeof t.access === 'string' && typeof t.refresh === 'string' ? t : null
  } catch { return null }
}

/** Re-reads storage, because another tab may have refreshed or logged out. */
export function getTokens(): Tokens | null {
  const now = read()
  if (now !== raw) { raw = now; tokens = parse(now) }
  return tokens
}

export function setTokens(next: Tokens | null) {
  tokens = next
  raw = next ? JSON.stringify(next) : null
  try {
    if (raw) localStorage.setItem(KEY, raw)
    else localStorage.removeItem(KEY)
  } catch { /* storage blocked */ }
  listeners.forEach((l) => l())
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) listener() }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage) }
}

/** Only decides which pages to show. The backend checks every request itself. */
export function readToken(access: string): { email: string; role: Role | null } | null {
  try {
    const part = access.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(part), (c) => c.charCodeAt(0))
    const claims = JSON.parse(new TextDecoder().decode(bytes))
    const roles: string[] = claims.roles ?? []
    const role = (['ADMIN', 'DOCTOR', 'PATIENT'] as const).find((r) => roles.includes(`ROLE_${r}`)) ?? null
    return { email: claims.sub, role }
  } catch { return null }
}
