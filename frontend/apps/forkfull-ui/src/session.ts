import { createContext, useContext } from 'react'
import type { SignedInUser } from './auth/accountService'

// Who is signed in, and the actions that change it. Provided by App,
// read by the landing page and the sign-in steps.
export interface SessionValue {
  user: SignedInUser | null
  // Called when an account action succeeds: shows the message and goes home.
  completeSignIn: (user: SignedInUser, message: string) => void
  signOut: () => void
}

export const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession must be used inside App')
  return session
}
