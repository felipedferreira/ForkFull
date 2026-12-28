import { createContext, useContext, useState } from 'react'

import type { SignedInUser } from './auth/accountService'

// Who is logged in, and the actions that change it. Provided by App,
// read by the landing page and the account pages.
export interface SessionValue {
  user: SignedInUser | null
  // An existing cook logged in: says so and goes home.
  completeSignIn: (user: SignedInUser) => void
  // A new account exists: goes to the welcome page.
  startWelcome: (user: SignedInUser) => void
  // Leaves the welcome page for home, with the name if one was saved.
  finishWelcome: (name?: string) => void
  signOut: () => void
}

export const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession must be used inside App')
  return session
}

// Whether someone was already logged in when this page opened. It ignores a log-in
// that happens on the page itself, which chooses its own next page.
export function useArrivedLoggedIn(): boolean {
  const { user } = useSession()
  const [arrivedLoggedIn] = useState(user !== null)
  return arrivedLoggedIn
}
