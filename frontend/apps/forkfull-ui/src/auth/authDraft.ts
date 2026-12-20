import { createContext, useCallback, useContext, useMemo, useState } from 'react'

// Values that must survive moving between sign-in routes. Per-step errors live in each step.
// The draft is kept in memory only, so a page reload starts the sign-up again.
export interface AuthDraft {
  ident: string
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  handle: string
  recoveryEmail: string
  cuisines: Set<string>
}

const emptyDraft = (): AuthDraft => ({
  ident: '',
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  handle: '',
  recoveryEmail: '',
  cuisines: new Set(),
})

export interface AuthDraftStore {
  draft: AuthDraft
  update: (changes: Partial<AuthDraft>) => void
  toggleCuisine: (cuisine: string) => void
}

export function useAuthDraftState(): AuthDraftStore {
  const [draft, setDraft] = useState<AuthDraft>(emptyDraft)

  const update = useCallback((changes: Partial<AuthDraft>) => setDraft((prev) => ({ ...prev, ...changes })), [])

  const toggleCuisine = useCallback(
    (cuisine: string) =>
      setDraft((prev) => {
        const cuisines = new Set(prev.cuisines)
        if (cuisines.has(cuisine)) cuisines.delete(cuisine)
        else cuisines.add(cuisine)
        return { ...prev, cuisines }
      }),
    [],
  )

  return useMemo(() => ({ draft, update, toggleCuisine }), [draft, update, toggleCuisine])
}

export const AuthDraftContext = createContext<AuthDraftStore | null>(null)

export function useAuthDraft(): AuthDraftStore {
  const store = useContext(AuthDraftContext)
  if (!store) throw new Error('useAuthDraft must be used inside AuthLayout')
  return store
}
