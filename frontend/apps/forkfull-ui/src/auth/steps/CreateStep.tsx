import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { FormField } from '../components/FormField'
import { PasswordField } from '../components/PasswordField'
import { useAuthDraft } from '../authDraft'
import { isValidEmail, passwordProblem } from '../validation'
import styles from '../Auth.module.css'
import { reportErrors } from './formErrors'
import { BackLink, StepTitle } from './shared'

type Field = 'firstName' | 'lastName' | 'email' | 'password' | 'confirmPassword'
const ORDER: readonly Field[] = ['firstName', 'lastName', 'email', 'password', 'confirmPassword']
const ids: Record<Field, string> = {
  firstName: 'create-first-name',
  lastName: 'create-last-name',
  email: 'create-email',
  password: 'create-password',
  confirmPassword: 'create-confirm-password',
}

// Step 1 of sign-up. Route: /sign-up
export function CreateStep() {
  const { draft, update } = useAuthDraft()
  const navigate = useNavigate()
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})

  const change = (field: Field) => (value: string) => {
    update({ [field]: value })
    if (errors[field]) setErrors({ ...errors, [field]: undefined })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const email = draft.email.trim().toLowerCase()
    const found: Partial<Record<Field, string>> = {}
    if (!draft.firstName.trim()) found.firstName = 'Enter your first name.'
    if (!draft.lastName.trim()) found.lastName = 'Enter your last name.'
    if (!isValidEmail(email)) found.email = 'That email looks incomplete. Check for a typo.'
    const problem = passwordProblem(draft.password)
    if (problem) found.password = problem
    else if (draft.confirmPassword !== draft.password) {
      found.confirmPassword = "The passwords don't match. Check both boxes."
    }
    if (reportErrors(found, ORDER, setErrors, (field) => ids[field])) return

    update({ email, firstName: draft.firstName.trim(), lastName: draft.lastName.trim() })
    navigate({ to: '/sign-up/username' })
  }

  return (
    <>
      <BackLink label="Back to sign in" onClick={() => navigate({ to: '/sign-in' })} />
      <StepTitle
        eyebrow="Step 1 of 3 · Account"
        title="Create your account"
        subtitle="It's free. You'll choose your username next."
      />
      <form onSubmit={submit} noValidate>
        <FormField
          id={ids.firstName}
          label="First name"
          autoComplete="given-name"
          value={draft.firstName}
          onChange={change('firstName')}
          error={errors.firstName}
        />
        <FormField
          id={ids.lastName}
          label="Last name"
          autoComplete="family-name"
          value={draft.lastName}
          onChange={change('lastName')}
          error={errors.lastName}
        />
        <FormField
          id={ids.email}
          label="Email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={draft.email}
          onChange={change('email')}
          error={errors.email}
        />
        <PasswordField
          id={ids.password}
          label="Password"
          autoComplete="new-password"
          meter
          value={draft.password}
          onChange={change('password')}
          error={errors.password}
        />
        <PasswordField
          id={ids.confirmPassword}
          label="Confirm password"
          revealLabel="Show confirmation"
          autoComplete="new-password"
          value={draft.confirmPassword}
          onChange={change('confirmPassword')}
          error={errors.confirmPassword}
        />
        <button type="submit" className="btn primary block">
          Continue
        </button>
      </form>
      <p className={styles.fine}>Use Show to check what you typed.</p>
    </>
  )
}
