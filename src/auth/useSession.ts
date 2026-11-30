import { useSyncExternalStore } from 'react'
import { getTokens, readToken, subscribe } from '../api/session'

export function useSession() {
  const access = useSyncExternalStore(subscribe, () => getTokens()?.access ?? null)
  const info = access ? readToken(access) : null
  return { loggedIn: !!info, email: info?.email ?? '', role: info?.role ?? null }
}
export const homeFor = (role: string | null) => (role === 'PATIENT' ? '/doctors' : role === 'DOCTOR' ? '/doctor' : role === 'ADMIN' ? '/admin' : '/login')
