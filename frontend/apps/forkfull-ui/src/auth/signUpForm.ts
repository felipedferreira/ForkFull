import { createContext, useContext } from 'react'
import { useForm } from '@tanstack/react-form'
import { firstInvalid, rule } from './formRules'
import { handleFormatProblem, isNonEmpty, isValidEmail, passwordProblem } from './validation'

// One form for the whole sign-up flow. It lives in memory above the sign-up
// routes (see SignUpLayout), so it survives moving between steps and is
// cleared by a page reload. Nothing is persisted.
export interface SignUpValues {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
  handle: string
  cuisines: string[]
  // Values the server refused as already in use.
  takenEmail: string
  takenHandle: string
}

export type SignUpField = keyof SignUpValues

export function useSignUpFormState(initialEmail: string) {
  return useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: initialEmail,
      password: '',
      confirmPassword: '',
      handle: '',
      cuisines: [] as string[],
      takenEmail: '',
      takenHandle: '',
    } satisfies SignUpValues,
  })
}

export type SignUpForm = ReturnType<typeof useSignUpFormState>

export const SignUpFormContext = createContext<SignUpForm | null>(null)

export function useSignUpForm(): SignUpForm {
  const form = useContext(SignUpFormContext)
  if (!form) throw new Error('useSignUpForm must be used inside SignUpLayout')
  return form
}

export const rules = {
  firstName: rule((value) => (isNonEmpty(value) ? undefined : 'Enter your first name.')),
  lastName: rule((value) => (isNonEmpty(value) ? undefined : 'Enter your last name.')),
  email: rule((value) => (isValidEmail(value) ? undefined : 'That email looks incomplete. Check for a typo.')),
  password: rule((value) => passwordProblem(value) ?? undefined),
  handle: rule((value) => handleFormatProblem(value)?.message),
}

// The confirmation is checked against the password in the same form.
export function confirmProblem(value: string, password: string): string | undefined {
  // A weak password has its own message; only compare once it is acceptable.
  if (passwordProblem(password)) return undefined
  return value !== password ? "The passwords don't match. Check both boxes." : undefined
}

// Validates the given fields as a submit would, and returns the first invalid one.
export function validateFields(form: SignUpForm, fields: readonly SignUpField[]): Promise<SignUpField | undefined> {
  return firstInvalid(fields, (field) => form.validateField(field, 'submit'))
}
