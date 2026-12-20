import { createContext, useCallback, useContext, useMemo, useState } from 'react'

// Values that must move between the sign-in, account and recovery pages.
// Each page's own form holds the rest (see signInForm.ts and signUpForm.ts).
// The draft is kept in memory only, so a page reload starts over.
export interface AuthDraft {
  email: string
  recoveryEmail: string
}

const emptyDraft = (): AuthDraft => ({
  email: '',
  recoveryEmail: '',
})

export interface AuthDraftStore {
  draft: AuthDraft
  update: (changes: Partial<AuthDraft>) => void
}

export function useAuthDraftState(): AuthDraftStore {
  const [draft, setDraft] = useState<AuthDraft>(emptyDraft)

  const update = useCallback((changes: Partial<AuthDraft>) => setDraft((prev) => ({ ...prev, ...changes })), [])

  return useMemo(() => ({ draft, update }), [draft, update])
}

export const AuthDraftContext = createContext<AuthDraftStore | null>(null)

export function useAuthDraft(): AuthDraftStore {
  const store = useContext(AuthDraftContext)
  if (!store) throw new Error('useAuthDraft must be used inside AuthLayout')
  return store
}
