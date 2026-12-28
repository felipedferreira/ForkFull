import { Button, Link } from '@radix-ui/themes'
import { Link as RouterLink } from '@tanstack/react-router'
import { type FormEvent, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { EmailField } from '../../components/EmailField'
import { FormError, UNAVAILABLE_TEXT } from '../../components/FormError'
import { SubmitButton } from '../../components/SubmitButton'
import { focusField } from '../../forms/focusField'
import { usePending } from '../../forms/usePending'
import { accountService, type Failure } from '../accountService'
import styles from '../Auth.module.css'
import { useAuthDraft } from '../authDraft'
import { AccountPage } from '../components/AccountPage'
import { EMAIL_PROBLEM, isValidEmail } from '../validation'

const EMAIL_ID = 'trouble-email'

const FAILURE_TEXT: Record<Failure['reason'], string> = {
  'not-connected': "Password recovery isn't connected yet.",
  unavailable: UNAVAILABLE_TEXT,
}

// Forgotten password or username. Route: /sign-in/trouble
export function TroublePage() {
  const { email: draftEmail, carryEmail } = useAuthDraft()
  const [email, setEmail] = useState(draftEmail)
  const [error, setError] = useState<string>()
  const [failure, setFailure] = useState<Failure['reason']>()
  // The email a message was requested for, once the request succeeds.
  const [sentTo, setSentTo] = useState<string>()
  const { pending, run, mounted } = usePending()
  const emailRef = useRef<HTMLInputElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    setFailure(undefined)
    const address = email.trim().toLowerCase()
    setEmail(address)
    if (!isValidEmail(address)) {
      flushSync(() => setError(EMAIL_PROBLEM))
      focusField(emailRef.current)
      return
    }
    void run(async () => {
      const result = await accountService.requestRecovery(address)
      if (!mounted.current) return
      if (result.ok) {
        flushSync(() => setSentTo(address))
        titleRef.current?.focus()
        return
      }
      setFailure(result.reason)
    })
  }

  const editEmail = () => {
    flushSync(() => setSentTo(undefined))
    focusField(emailRef.current)
  }

  const keepEmail = () => carryEmail(email)

  if (sentTo) {
    return (
      <AccountPage title="Check your inbox" titleRef={titleRef} photo="bread" result>
        <p className={styles.sent}>
          If an account uses <b>{sentTo}</b>, a reset link and your username are on the way.
        </p>
        <p className="hint">Can't find it? Look in your spam folder.</p>
        <div className={styles.gap}>
          <Button asChild size="4" className="block">
            <RouterLink to="/sign-in" onClick={keepEmail}>
              Back to log in
            </RouterLink>
          </Button>
        </div>
        <p className={styles.links}>
          <Link asChild underline="always" weight="bold">
            <button type="button" onClick={editEmail}>
              Use a different email
            </button>
          </Link>
        </p>
      </AccountPage>
    )
  }

  return (
    <AccountPage title="Forgot your password?" photo="bread">
      <p className={styles.lead}>Enter your email. We'll send a reset link and your username.</p>
      <form onSubmit={submit} noValidate>
        <EmailField
          id={EMAIL_ID}
          ref={emailRef}
          readOnly={pending}
          value={email}
          onChange={(value) => {
            setEmail(value)
            setError(undefined)
          }}
          error={error}
        />
        <FormError text={failure && FAILURE_TEXT[failure]} />
        <SubmitButton pending={pending} pendingText="Sending…" retry={failure === 'unavailable'}>
          Send reset link
        </SubmitButton>
      </form>
      <p className={styles.links}>
        <Link asChild underline="always" weight="bold">
          <RouterLink to="/sign-in" onClick={keepEmail}>
            Back to log in
          </RouterLink>
        </Link>
      </p>
    </AccountPage>
  )
}
