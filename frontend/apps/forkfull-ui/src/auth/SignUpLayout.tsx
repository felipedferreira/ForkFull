import { Outlet } from '@tanstack/react-router'
import { useAuthDraft } from './authDraft'
import { SignUpFormContext, useSignUpFormState } from './signUpForm'

// Owns the sign-up form for every sign-up step. It stays mounted while the
// steps change, so the form keeps its values in memory. The email typed on
// the sign-in page is only used to prefill the first step.
export function SignUpLayout() {
  const { draft } = useAuthDraft()
  const form = useSignUpFormState(draft.email)
  return (
    <SignUpFormContext.Provider value={form}>
      <Outlet />
    </SignUpFormContext.Provider>
  )
}
