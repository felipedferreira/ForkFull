import { Button, Link } from '@radix-ui/themes'
import { useStore } from '@tanstack/react-form'
import { Navigate, Link as RouterLink } from '@tanstack/react-router'
import { type FormEvent, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { EmailField } from '../../components/EmailField'
import { FormError, UNAVAILABLE_TEXT } from '../../components/FormError'
import { FormField } from '../../components/FormField'
import { PasswordField } from '../../components/PasswordField'
import { SubmitButton } from '../../components/SubmitButton'
import { focusField } from '../../forms/focusField'
import { submitForm, SubmitRefused } from '../../forms/submitForm'
import { usePending } from '../../forms/usePending'
import { useArrivedLoggedIn, useSession } from '../../session'
import { accountService, type Failure } from '../accountService'
import styles from '../Auth.module.css'
import { useAuthDraft } from '../authDraft'
import { AccountPage } from '../components/AccountPage'
import { firstInvalid, visibleError } from '../formRules'
import { signUpRules, useSignUpForm } from '../signUpForm'
import { useHandleCheck } from '../useHandleCheck'
import { handleProblem, nameProblem, normalizeHandle, normalizeName, passwordProblem } from '../validation'

const FIELDS = ['firstName', 'lastName', 'email', 'handle', 'password'] as const
const NAME_HINT_ID = 'signup-name-hint'
const NAMES = [
  { name: 'firstName', label: 'First name', autoComplete: 'given-name', problemLabel: 'first name' },
  { name: 'lastName', label: 'Last name', autoComplete: 'family-name', problemLabel: 'last name' },
] as const
const ids = { firstName: 'signup-first-name', lastName: 'signup-last-name', email: 'signup-email', handle: 'signup-username', password: 'signup-password' }

const FAILURE_TEXT: Record<Failure['reason'], string> = {
  'not-connected': "Creating an account isn't connected yet. What you typed is still here.",
  unavailable: UNAVAILABLE_TEXT,
}

// One page: first and last name, email, username and password. Route: /sign-up
export function SignUpPage() {
  const { email: draftEmail, carryEmail } = useAuthDraft()
  const { startWelcome } = useSession()
  const arrivedLoggedIn = useArrivedLoggedIn()
  const [failure, setFailure] = useState<Failure['reason']>()
  // What the server refused when creating the account. This outranks an earlier check.
  const [refusedEmail, setRefusedEmail] = useState<string>()
  const [refusedHandle, setRefusedHandle] = useState<{ handle: string; suggestions: string[] }>()
  const { pending, run, mounted } = usePending()
  const fields = {
    firstName: useRef<HTMLInputElement>(null),
    lastName: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    handle: useRef<HTMLInputElement>(null),
    password: useRef<HTMLInputElement>(null),
  }

  const form = useSignUpForm(draftEmail, {
    onSubmit: (account) =>
      run(async () => {
        const result = await accountService.createAccount(account)
        if (!mounted.current) return
        if (result.ok) {
          startWelcome({ handle: account.handle, firstName: account.firstName, lastName: account.lastName })
          return
        }
        if (result.reason === 'email-taken') {
          flushSync(() => setRefusedEmail(account.email))
          focusField(fields.email.current)
        } else if (result.reason === 'handle-taken') {
          flushSync(() => setRefusedHandle({ handle: account.handle, suggestions: result.suggestions }))
          focusField(fields.handle.current)
        } else {
          setFailure(result.reason)
        }
        throw new SubmitRefused(result.reason)
      }),
    onInvalid: () => {
      const invalid = firstInvalid(FIELDS, (field) => form.getFieldMeta(field)?.errors)
      if (invalid) focusField(fields[invalid].current)
    },
  })
  const { email, handle, password } = useStore(form.store, (state) => state.values)
  const attempted = useStore(form.store, (state) => state.submissionAttempts > 0)
  const check = useHandleCheck(handle)

  if (arrivedLoggedIn) return <Navigate to="/" replace />

  const emailTaken = refusedEmail !== undefined && email.trim().toLowerCase() === refusedEmail
  const problem = handleProblem(handle)
  const refusal = refusedHandle?.handle === handle ? refusedHandle : undefined
  const checkedTaken = check?.ok && !check.available ? check : undefined
  const suggestions = (refusal ?? checkedTaken)?.suggestions
  const handleTaken = suggestions !== undefined

  let handleHint = `Your public page: forkfull.com/${handle || 'yourname'}`
  if (handle && !problem && !check) handleHint = `Checking forkfull.com/${handle}…`
  else if (check && !check.ok) handleHint = `forkfull.com/${handle}. We can't check if it's free right now, but you can continue.`

  let handleError: string | undefined
  if (handleTaken) handleError = suggestions.length > 0 ? 'That username is taken. Try one of these:' : 'That username is taken. Try another.'
  else if (problem?.bad || (problem && attempted)) handleError = problem.message

  const passwordSuccess = passwordProblem(password) === null ? 'At least 8 characters, a number and a symbol' : undefined
  // Settled results only; "Checking…" and the plain hint are not read out.
  let announce = ''
  if (handleTaken || problem?.bad) announce = handleError ?? ''
  else if (check) announce = check.ok ? `${handle} is available` : handleHint

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (form.state.isSubmitting) return
    setFailure(undefined)
    for (const { name } of NAMES) form.setFieldValue(name, normalizeName(form.getFieldValue(name)))
    form.setFieldValue('email', form.getFieldValue('email').trim().toLowerCase())
    void submitForm(form)
  }

  return (
    <AccountPage title="Create your account" photo="brigadeiro">
      <form onSubmit={submit} noValidate>
        {/* Read before typing, and by both fields. */}
        <p id={NAME_HINT_ID} className={`hint ${styles.nameHint}`}>
          Your full name is shown on your public page.
        </p>
        {NAMES.map(({ name, label, autoComplete, problemLabel }) => (
          <form.Field key={name} name={name} validators={signUpRules[name]}>
            {(field) => {
              // Too long is said while typing; missing only after a try.
              const problem = nameProblem(field.state.value, problemLabel)
              const error = problem?.bad || (problem && attempted) ? problem.message : undefined
              return (
                <FormField
                  id={ids[name]}
                  ref={fields[name]}
                  label={label}
                  type="text"
                  autoComplete={autoComplete}
                  autoCapitalize="words"
                  autoCorrect="off"
                  spellCheck={false}
                  dir="auto"
                  aria-describedby={NAME_HINT_ID}
                  readOnly={pending}
                  value={field.state.value}
                  onChange={field.handleChange}
                  announce={problem?.bad ? problem.message : ''}
                  error={error}
                />
              )
            }}
          </form.Field>
        ))}
        <form.Field
          name="email"
          validators={{
            onChange: signUpRules.email.onChange,
            onSubmit: ({ value }) => signUpRules.email.onSubmit({ value }) ?? (emailTaken ? 'Already has an account.' : undefined),
          }}
        >
          {(field) => (
            <EmailField
              id={ids.email}
              ref={fields.email}
              readOnly={pending}
              value={field.state.value}
              onChange={field.handleChange}
              hint="Never shown on your page."
              error={
                emailTaken ? (
                  <>
                    This email already has an account.{' '}
                    <Link asChild underline="always" weight="bold">
                      <RouterLink to="/sign-in" onClick={() => carryEmail(email)}>
                        Log in instead
                      </RouterLink>
                    </Link>
                  </>
                ) : (
                  visibleError(field.state.meta.errors, attempted)
                )
              }
            />
          )}
        </form.Field>
        <form.Field
          name="handle"
          validators={{
            onChange: signUpRules.handle.onChange,
            onSubmit: ({ value }) => signUpRules.handle.onSubmit({ value }) ?? (handleTaken ? 'Taken.' : undefined),
          }}
        >
          {(field) => (
            <FormField
              id={ids.handle}
              ref={fields.handle}
              label="Username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="yourname"
              readOnly={pending}
              value={field.state.value}
              onChange={(value) => field.handleChange(normalizeHandle(value))}
              announce={announce}
              hint={handleHint}
              success={check?.ok && check.available ? `forkfull.com/${handle} is available` : undefined}
              error={handleError}
            >
              {suggestions && suggestions.length > 0 ? (
                <div className={styles.chips} role="group" aria-label="Free usernames">
                  {suggestions.map((suggestion) => (
                    <Button
                      key={suggestion}
                      type="button"
                      size="3"
                      variant="outline"
                      color="gray"
                      highContrast
                      radius="full"
                      onClick={() => {
                        flushSync(() => field.handleChange(suggestion))
                        focusField(fields.handle.current)
                      }}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              ) : null}
            </FormField>
          )}
        </form.Field>
        <form.Field name="password" validators={signUpRules.password}>
          {(field) => (
            <PasswordField
              id={ids.password}
              ref={fields.password}
              label="Password"
              autoComplete="new-password"
              readOnly={pending}
              value={field.state.value}
              onChange={field.handleChange}
              hint="At least 8 characters, a number and a symbol."
              success={passwordSuccess}
              error={visibleError(field.state.meta.errors, attempted)}
              // Several problems can follow each other while typing, so each new one is read out.
              announce={attempted ? (visibleError(field.state.meta.errors, attempted) ?? passwordSuccess ?? '') : ''}
            />
          )}
        </form.Field>
        <FormError text={failure && FAILURE_TEXT[failure]} />
        <SubmitButton pending={pending} pendingText="Creating your account…" retry={failure === 'unavailable'}>
          Create account
        </SubmitButton>
      </form>
      <p className={styles.fine}>By creating an account you agree to the Terms and Privacy Policy.</p>
      <p className={styles.links}>
        Have an account?{' '}
        <Link asChild underline="always" weight="bold">
          <RouterLink to="/sign-in" onClick={() => carryEmail(email)}>
            Log in
          </RouterLink>
        </Link>
      </p>
    </AccountPage>
  )
}
