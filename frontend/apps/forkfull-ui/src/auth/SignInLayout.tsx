import { Outlet } from '@tanstack/react-router'
import { SignInFormContext, useSignInFormState } from './signInForm'

// Owns the sign-in form for the sign-in page. The form is in memory only:
// leaving the page for sign-up or account recovery clears it.
export function SignInLayout() {
  const form = useSignInFormState()
  return (
    <SignInFormContext.Provider value={form}>
      <Outlet />
    </SignInFormContext.Provider>
  )
}
