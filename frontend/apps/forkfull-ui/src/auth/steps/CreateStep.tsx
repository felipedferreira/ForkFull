import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-form'
import { FormField } from '../components/FormField'
import { PasswordField } from '../components/PasswordField'
import { useAuthDraft } from '../authDraft'
import { visibleError } from '../formRules'
import { confirmProblem, rules, useSignUpForm, validateFields, type SignUpField } from '../signUpForm'
import styles from '../Auth.module.css'
import { focusField } from './formErrors'
import { BackLink, StepTitle } from './shared'

const STEP_FIELDS: readonly SignUpField[] = ['firstName', 'lastName', 'email', 'password', 'confirmPassword']
const ids: Record<'firstName' | 'lastName' | 'email' | 'password' | 'confirmPassword', string> = {
  firstName: 'create-first-name',
  lastName: 'create-last-name',
  email: 'create-email',
  password: 'create-password',
  confirmPassword: 'create-confirm-password',
}

// Step 1 of sign-up. Route: /sign-up
export function CreateStep() {
  const form = useSignUpForm()
  const navigate = useNavigate()
  const { update } = useAuthDraft()
  const [attempted, setAttempted] = useState(false)
  const takenEmail = useStore(form.store, (state) => state.values.takenEmail)
  const takenEmailError = (email: string) =>
    takenEmail && email.trim().toLowerCase() === takenEmail
      ? 'An account already uses this email. Use a different one, or go back to sign in.'
      : undefined

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setAttempted(true)
    form.setFieldValue('firstName', form.getFieldValue('firstName').trim())
    form.setFieldValue('lastName', form.getFieldValue('lastName').trim())
    form.setFieldValue('email', form.getFieldValue('email').trim().toLowerCase())

    const invalid = await validateFields(form, STEP_FIELDS)
    if (invalid) {
      focusField(ids[invalid as keyof typeof ids])
      return
    }
    if (takenEmailError(form.getFieldValue('email'))) {
      focusField(ids.email)
      return
    }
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
        <form.Field name="firstName" validators={rules.firstName}>
          {(field) => (
            <FormField
              id={ids.firstName}
              label="First name"
              autoComplete="given-name"
              value={field.state.value}
              onChange={field.handleChange}
              error={visibleError(field.state.meta.errors, attempted)}
            />
          )}
        </form.Field>
        <form.Field name="lastName" validators={rules.lastName}>
          {(field) => (
            <FormField
              id={ids.lastName}
              label="Last name"
              autoComplete="family-name"
              value={field.state.value}
              onChange={field.handleChange}
              error={visibleError(field.state.meta.errors, attempted)}
            />
          )}
        </form.Field>
        <form.Field name="email" validators={rules.email}>
          {(field) => (
            <>
              <FormField
                id={ids.email}
                label="Email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                value={field.state.value}
                onChange={field.handleChange}
                error={takenEmailError(field.state.value) ?? visibleError(field.state.meta.errors, attempted)}
              />
              {takenEmailError(field.state.value) ? (
                <button
                  type="button"
                  className="link"
                  onClick={() => {
                    update({ recoveryEmail: takenEmail })
                    navigate({ to: '/sign-in/trouble' })
                  }}
                >
                  Reset password or find your username
                </button>
              ) : null}
            </>
          )}
        </form.Field>
        <form.Field name="password" validators={rules.password}>
          {(field) => (
            <PasswordField
              id={ids.password}
              label="Password"
              autoComplete="new-password"
              meter
              value={field.state.value}
              onChange={field.handleChange}
              error={visibleError(field.state.meta.errors, attempted)}
            />
          )}
        </form.Field>
        <form.Field
          name="confirmPassword"
          validators={{
            onChange: ({ value, fieldApi }) => confirmProblem(value, fieldApi.form.getFieldValue('password')),
            onChangeListenTo: ['password'],
            onSubmit: ({ value, fieldApi }) => confirmProblem(value, fieldApi.form.getFieldValue('password')),
          }}
        >
          {(field) => (
            <PasswordField
              id={ids.confirmPassword}
              label="Confirm password"
              revealLabel="Show confirmation"
              autoComplete="new-password"
              value={field.state.value}
              onChange={field.handleChange}
              error={visibleError(field.state.meta.errors, attempted)}
            />
          )}
        </form.Field>
        <button type="submit" className="btn primary block">
          Continue
        </button>
      </form>
      <p className={styles.fine}>Use Show to check what you typed.</p>
    </>
  )
}
