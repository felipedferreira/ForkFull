import { createContext, useCallback, useContext, useMemo, useState } from 'react'

// The email that moves between the log-in, sign-up and recovery pages, so nobody
// types it twice. It is kept in memory only, so a page reload starts over.
export interface AuthDraftStore {
  email: string
  // Remembers the value if it could be an email; a username is ignored.
  carryEmail: (value: string) => void
}

export function useAuthDraftState(): AuthDraftStore {
  const [email, setEmail] = useState('')

  const carryEmail = useCallback((value: string) => {
    const next = value.trim().toLowerCase()
    if (next.includes('@')) setEmail(next)
  }, [])

  return useMemo(() => ({ email, carryEmail }), [email, carryEmail])
}

export const AuthDraftContext = createContext<AuthDraftStore | null>(null)

export function useAuthDraft(): AuthDraftStore {
  const store = useContext(AuthDraftContext)
  if (!store) throw new Error('useAuthDraft must be used inside AuthLayout')
  return store
}
