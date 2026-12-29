import { useForm } from '@tanstack/react-form'

import { rule, type SubmitHandlers } from './formRules'
import { EMAIL_PROBLEM, handleProblem, isValidEmail, nameProblem, passwordProblem } from './validation'

// The sign-up form. It lives in memory and is cleared by a page reload.
export interface SignUpValues {
  firstName: string
  lastName: string
  email: string
  handle: string
  password: string
}

export function useSignUpForm(initialEmail: string, { onSubmit, onInvalid }: SubmitHandlers<SignUpValues>) {
  const defaultValues: SignUpValues = { firstName: '', lastName: '', email: initialEmail, handle: '', password: '' }
  return useForm({
    defaultValues,
    formId: 'sign-up',
    // Check every field on every try. Otherwise the first try shows only the errors already found.
    canSubmitWhenInvalid: true,
    onSubmit: ({ value }) => onSubmit(value),
    onSubmitInvalid: onInvalid,
  })
}

export const signUpRules = {
  firstName: rule((value) => nameProblem(value, 'first name')?.message),
  lastName: rule((value) => nameProblem(value, 'last name')?.message),
  email: rule((value) => (isValidEmail(value) ? undefined : EMAIL_PROBLEM)),
  handle: rule((value) => handleProblem(value)?.message),
  password: rule((value) => passwordProblem(value) ?? undefined),
}
