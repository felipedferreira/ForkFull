import { Checkbox, Link, Text } from '@radix-ui/themes'
import { useStore } from '@tanstack/react-form'
import { Navigate, Link as RouterLink } from '@tanstack/react-router'
import { type FormEvent, useRef, useState } from 'react'

import { FormError, UNAVAILABLE_TEXT } from '../../components/FormError'
import { FormField } from '../../components/FormField'
import { PasswordField } from '../../components/PasswordField'
import { SubmitButton } from '../../components/SubmitButton'
import { focusField } from '../../forms/focusField'
import { submitForm, SubmitRefused } from '../../forms/submitForm'
import { usePending } from '../../forms/usePending'
import { useArrivedLoggedIn, useSession } from '../../session'
import { accountService, type SignInResult } from '../accountService'
import styles from '../Auth.module.css'
import { useAuthDraft } from '../authDraft'
import { AccountPage } from '../components/AccountPage'
import { firstInvalid, visibleError } from '../formRules'
import { signInRules, useSignInForm } from '../signInForm'

const FIELDS = ['ident', 'password'] as const
const ids = { ident: 'login-ident', password: 'login-password' }

type FailureReason = Extract<SignInResult, { ok: false }>['reason']

const FAILURE_TEXT: Record<FailureReason, string> = {
  'not-connected': "Logging in isn't connected yet.",
  'invalid-credentials': "That doesn't match an account. Check both and try again.",
  unavailable: UNAVAILABLE_TEXT,
}

// Email or username, and password, on one page. Route: /sign-in
export function LogInPage() {
  const { email: draftEmail, carryEmail } = useAuthDraft()
  const { completeSignIn } = useSession()
  const arrivedLoggedIn = useArrivedLoggedIn()
  const [failure, setFailure] = useState<FailureReason>()
  const { pending, run, mounted } = usePending()
  const fields = { ident: useRef<HTMLInputElement>(null), password: useRef<HTMLInputElement>(null) }

  const form = useSignInForm(draftEmail, {
    onSubmit: (values) =>
      run(async () => {
        const result = await accountService.signIn(values.ident, values.password, values.keepSignedIn)
        if (!mounted.current) return
        if (result.ok) {
          completeSignIn(result.user)
          return
        }
        setFailure(result.reason)
        focusField(fields.password.current)
        throw new SubmitRefused(result.reason)
      }),
    onInvalid: () => {
      const invalid = firstInvalid(FIELDS, (field) => form.getFieldMeta(field)?.errors)
      if (invalid) focusField(fields[invalid].current)
    },
  })
  const ident = useStore(form.store, (state) => state.values.ident)
  const attempted = useStore(form.store, (state) => state.submissionAttempts > 0)

  if (arrivedLoggedIn) return <Navigate to="/" replace />

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (form.state.isSubmitting) return
    setFailure(undefined)
    form.setFieldValue('ident', form.getFieldValue('ident').trim())
    void submitForm(form)
  }

  return (
    <AccountPage title="Welcome back" tabTitle="Log in" photo="bread">
      <form onSubmit={submit} noValidate>
        <FormError text={failure && FAILURE_TEXT[failure]} />
        <form.Field name="ident" validators={signInRules.ident}>
          {(field) => (
            <FormField
              id={ids.ident}
              ref={fields.ident}
              label="Email or username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              readOnly={pending}
              value={field.state.value}
              onChange={field.handleChange}
              error={visibleError(field.state.meta.errors, attempted)}
            />
          )}
        </form.Field>
        <form.Field name="password" validators={signInRules.password}>
          {(field) => (
            <PasswordField
              id={ids.password}
              ref={fields.password}
              label="Password"
              autoComplete="current-password"
              readOnly={pending}
              value={field.state.value}
              onChange={field.handleChange}
              error={visibleError(field.state.meta.errors, attempted)}
            />
          )}
        </form.Field>
        <div className={styles.options}>
          <form.Field name="keepSignedIn">
            {(field) => (
              <Text as="label" className={styles.check}>
                <Checkbox
                  size="3"
                  checked={field.state.value}
                  onCheckedChange={(checked) => field.handleChange(checked === true)}
                />
                Keep me logged in
              </Text>
            )}
          </form.Field>
          <Link asChild underline="always">
            <RouterLink to="/sign-in/trouble" onClick={() => carryEmail(ident)}>
              Forgot your password?
            </RouterLink>
          </Link>
        </div>
        <SubmitButton pending={pending} pendingText="Logging in…" retry={failure === 'unavailable'}>
          Log in
        </SubmitButton>
      </form>
      <p className={styles.links}>
        New here?{' '}
        <Link asChild underline="always" weight="bold">
          <RouterLink to="/sign-up" onClick={() => carryEmail(ident)}>
            Create an account
          </RouterLink>
        </Link>
      </p>
    </AccountPage>
  )
}
