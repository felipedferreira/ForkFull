import { Outlet } from '@tanstack/react-router'
import { useAuthDraft } from './authDraft'
import { SignUpFormContext, useSignUpFormState } from './signUpForm'
import { usePending } from './steps/usePending'
import { CreateRequestContext } from './createRequest'

// Owns the sign-up form for every sign-up step. It stays mounted while the
// steps change, so the form keeps its values in memory. The email typed on
// the sign-in page is only used to prefill the first step.
export function SignUpLayout() {
  const { draft } = useAuthDraft()
  const form = useSignUpFormState(draft.email)
  // Held here so that leaving step 3 and returning cannot start a second request.
  const createRequest = usePending()
  return (
    <SignUpFormContext.Provider value={form}>
      <CreateRequestContext.Provider value={createRequest}>
        <Outlet />
      </CreateRequestContext.Provider>
    </SignUpFormContext.Provider>
  )
}
