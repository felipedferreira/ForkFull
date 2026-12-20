import { useEffect, useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-form'
import { accountService, type HandleCheck } from '../accountService'
import { rules, useSignUpForm, validateFields } from '../signUpForm'
import { handleFormatProblem, normalizeHandle } from '../validation'
import styles from '../Auth.module.css'
import { focusField } from './formErrors'
import { BackLink, PendingStatus, StepTitle } from './shared'
import { usePending } from './usePending'

const INPUT_ID = 'create-handle'
const HINT_ID = 'create-handle-hint'
const CHECK_DELAY_MS = 450

// Step 2 of sign-up. Route: /sign-up/username. Needs the account step first.
export function HandleStep() {
  const form = useSignUpForm()
  const navigate = useNavigate()
  const values = useStore(form.store, (state) => state.values)
  const handle = values.handle
  const format = handleFormatProblem(handle)
  const formatOk = format === null
  const { pending, run, mounted } = usePending()
  // The last availability answer, tied to the handle it was asked about.
  const [checked, setChecked] = useState<{ handle: string; result: HandleCheck } | null>(null)

  useEffect(() => {
    if (!formatOk) return
    let active = true
    const timer = window.setTimeout(() => {
      accountService.checkHandle(handle).then((result) => {
        if (active) setChecked({ handle, result })
      })
    }, CHECK_DELAY_MS)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [handle, formatOk])

  // Opened without the account step (for example after a reload): start again.
  if (!values.email || !values.password) return <Navigate to="/sign-up" replace />

  const answer = formatOk && checked !== null && checked.handle === handle ? checked.result : null

  let status: { text: string; tone: '' | 'bad' | 'ok' }
  const takenText = `forkfull.com/${handle} is taken.`
  if (format) status = { text: format.message, tone: format.bad ? 'bad' : '' }
  // Refused when the account was created, which outranks an earlier check.
  else if (handle === values.takenHandle) status = { text: takenText, tone: 'bad' }
  else if (!answer) status = { text: 'Checking…', tone: '' }
  else if (!answer.ok) {
    status = {
      text:
        answer.reason === 'unavailable'
          ? "We couldn't check that username. You can continue, and we'll confirm it when you create your account."
          : 'Username availability is not connected yet.',
      tone: '',
    }
  } else if (!answer.available) status = { text: takenText, tone: 'bad' }
  else status = { text: `forkfull.com/${handle} is yours.`, tone: 'ok' }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      const invalid = await validateFields(form, ['handle'])
      if (invalid || handle === values.takenHandle) {
        focusField(INPUT_ID)
        return
      }
      // Wait for the answer if the check has not finished. A failed check does not
      // block: creating the account is what finally decides.
      const result = answer ?? (await accountService.checkHandle(handle))
      if (!mounted.current || form.state.values.handle !== handle) return
      if (result.ok && !result.available) {
        flushSync(() => setChecked({ handle, result }))
        focusField(INPUT_ID)
        return
      }
      void navigate({ to: '/sign-up/feed' })
    })
  }

  return (
    <>
      <BackLink label="Back" onClick={() => navigate({ to: '/sign-up' })} />
      <StepTitle
        eyebrow="Step 2 of 3 · Your kitchen"
        title="Claim your kitchen's address"
        subtitle="This is your public page. You can also use it to sign in."
      />
      <form onSubmit={submit} noValidate>
        <form.Field name="handle" validators={rules.handle}>
          {(field) => (
            <div className="field">
              <label htmlFor={INPUT_ID}>Username</label>
              <div className={styles.urlField} data-invalid={status.tone === 'bad'}>
                <span aria-hidden="true">forkfull.com/</span>
                <input
                  id={INPUT_ID}
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(normalizeHandle(event.target.value))}
                  aria-describedby={HINT_ID}
                  aria-invalid={status.tone === 'bad' ? true : undefined}
                />
              </div>
              <p id={HINT_ID} className={status.tone ? `hint ${status.tone}` : 'hint'} role="status" aria-live="polite">
                {status.text}
              </p>
            </div>
          )}
        </form.Field>
        <button type="submit" className="btn primary block" disabled={!formatOk} aria-disabled={pending}>
          {pending ? 'Checking…' : 'Continue'}
        </button>
      </form>
      <PendingStatus text={pending ? 'Checking…' : ''} />
    </>
  )
}
