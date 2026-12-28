import { useForm } from '@tanstack/react-form'

import { rule, type SubmitHandlers } from './formRules'
import { EMAIL_PROBLEM, isValidEmail } from './validation'

// The log-in form. It lives in memory and is cleared by a page reload.
export interface SignInValues {
  ident: string
  password: string
  keepSignedIn: boolean
}

export function useSignInForm(initialIdent: string, { onSubmit, onInvalid }: SubmitHandlers<SignInValues>) {
  const defaultValues: SignInValues = { ident: initialIdent, password: '', keepSignedIn: true }
  return useForm({
    defaultValues,
    formId: 'sign-in',
    // Check every field on every try. Otherwise the first try shows only the errors already found.
    canSubmitWhenInvalid: true,
    onSubmit: ({ value }) => onSubmit(value),
    onSubmitInvalid: onInvalid,
  })
}

export const signInRules = {
  ident: rule((value) => {
    const ident = value.trim()
    if (!ident) return 'Enter your email or username.'
    if (ident.includes('@') && !isValidEmail(ident)) return EMAIL_PROBLEM
    return undefined
  }),
  password: rule((value) => (value ? undefined : 'Enter your password.')),
}
