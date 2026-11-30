import { getTokens, setTokens } from './session'
import type { Tokens } from './types'

const BASE = import.meta.env.VITE_API_URL ?? '/backend'

export class ApiError extends Error {
  /** 0 means the server could not be reached. */
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

async function send(method: string, path: string, body?: unknown, token?: string): Promise<Response> {
  try {
    const res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
    // The proxy answers 502/504 (or an empty 500) while the backend is stopped
    if (res.status === 502 || res.status === 504) throw new ApiError(0, 'unreachable')
    return res
  } catch (e) {
    throw e instanceof ApiError ? e : new ApiError(0, 'unreachable')
  }
}

async function parse<T>(res: Response): Promise<T> {
  const text = await res.text()
  let data: unknown = text
  try { data = text ? JSON.parse(text) : null } catch { /* plain text answer */ }
  if (res.ok) return data as T
  const message = typeof data === 'string' ? data : ((data as { message?: string } | null)?.message ?? '')
  if (res.status === 500 && !text) throw new ApiError(0, 'unreachable')
  throw new ApiError(res.status, message)
}

interface LoginResponse { 'access-token': string; 'refresh-token': string }
export const toTokens = (r: LoginResponse): Tokens => ({ access: r['access-token'], refresh: r['refresh-token'] })

let refreshing: Promise<void> | null = null

/** Refresh tokens work once, so only one refresh may run at a time, across all tabs. */
function refresh(usedAccess: string): Promise<void> {
  const run = async () => {
    const current = getTokens()
    if (!current || current.access !== usedAccess) return // another tab already did it
    const res = await send('POST', '/auth/refresh-token', undefined, current.refresh)
    if (res.ok) setTokens(toTokens(await parse<LoginResponse>(res)))
    else if (res.status >= 400 && res.status < 500) setTokens(null)
    else await parse(res)
  }
  refreshing ??= (navigator.locks ? navigator.locks.request('df.refresh', run) : run())
    .then(() => undefined)
    .finally(() => { refreshing = null })
  return refreshing
}

/** A request that needs the user to be logged in. */
export async function authed<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getTokens()?.access
  if (!token) throw new ApiError(401, '')
  let res = await send(method, path, body, token)
  if (res.status === 401) {
    await refresh(token)
    const next = getTokens()?.access
    if (!next) throw new ApiError(401, '')
    res = await send(method, path, body, next)
    if (res.status === 401) setTokens(null)
  }
  return parse<T>(res)
}

/** A request that works without logging in. */
export async function open<T>(method: string, path: string, body?: unknown): Promise<T> {
  return parse<T>(await send(method, path, body))
}

export async function logout() {
  const token = getTokens()?.access
  setTokens(null)
  if (token) await send('POST', '/auth/logout', undefined, token).catch(() => undefined)
}
