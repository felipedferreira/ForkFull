import { createContext, useContext } from 'react'
import { useForm } from '@tanstack/react-form'
import { rule } from './formRules'
import { isValidEmail } from './validation'

// The sign-in form. It lives in memory above the sign-in page (see SignInLayout)
// and is cleared by a page reload. Nothing is persisted.
export interface SignInValues {
  ident: string
  password: string
  keepSignedIn: boolean
}

export type SignInField = keyof SignInValues

export function useSignInFormState() {
  const defaultValues: SignInValues = { ident: '', password: '', keepSignedIn: true }
  return useForm({ defaultValues })
}

export type SignInForm = ReturnType<typeof useSignInFormState>

export const SignInFormContext = createContext<SignInForm | null>(null)

export function useSignInForm(): SignInForm {
  const form = useContext(SignInFormContext)
  if (!form) throw new Error('useSignInForm must be used inside SignInLayout')
  return form
}

export const signInRules = {
  ident: rule((value) => {
    const ident = value.trim()
    if (!ident) return 'Enter your email or username.'
    if (ident.includes('@') && !isValidEmail(ident)) return 'That email looks incomplete. Check for a typo.'
    return undefined
  }),
  password: rule((value) => (value ? undefined : 'Enter your password.')),
}
