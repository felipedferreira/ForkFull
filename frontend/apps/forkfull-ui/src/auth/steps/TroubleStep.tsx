import { useState, type FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate } from '@tanstack/react-router'
import { FormField } from '../components/FormField'
import { accountService } from '../accountService'
import { useAuthDraft } from '../authDraft'
import { isValidEmail } from '../validation'
import { focusField } from './formErrors'
import { BackLink, FormNote, PendingStatus, StepTitle, UNAVAILABLE_TEXT } from './shared'
import { usePending } from './usePending'

const EMAIL_ID = 'trouble-email'

// Password recovery. Route: /sign-in/trouble
export function TroubleStep() {
  const { draft, update } = useAuthDraft()
  const navigate = useNavigate()
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()
  // The email a recovery message was requested for, once the request succeeds.
  const [sentTo, setSentTo] = useState<string>()
  const { pending, run, mounted } = usePending()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      setNotice(undefined)
      const email = draft.recoveryEmail.trim().toLowerCase()
      if (!isValidEmail(email)) {
        setError('Enter the email you signed up with.')
        focusField(EMAIL_ID)
        return
      }
      update({ recoveryEmail: email })
      const result = await accountService.requestRecovery(email)
      if (!mounted.current) return
      if (result.ok) {
        flushSync(() => setSentTo(email))
        document.querySelector<HTMLElement>('main h2')?.focus()
        return
      }
      setNotice(result.reason === 'unavailable' ? UNAVAILABLE_TEXT : 'Password recovery is not connected yet.')
      focusField(EMAIL_ID)
    })
  }

  const editEmail = () => {
    flushSync(() => setSentTo(undefined))
    focusField(EMAIL_ID)
  }

  const back = <BackLink label="Back to sign in" onClick={() => navigate({ to: '/sign-in' })} />

  if (sentTo) {
    return (
      <>
        {back}
        <StepTitle
          key="sent"
          title="Check your email"
          subtitle={`If an account uses ${sentTo}, we've sent it your username and a link to reset your password. It can take a few minutes. Check your spam folder too.`}
        />
        <button type="button" className="link" onClick={editEmail}>
          Use a different email
        </button>
      </>
    )
  }

  return (
    <>
      {back}
      <StepTitle
        title="Trouble signing in?"
        subtitle="Enter the email you signed up with. One message brings your username and a link to reset your password."
      />
      <form onSubmit={submit} noValidate>
        <FormField
          id={EMAIL_ID}
          label="Email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          value={draft.recoveryEmail}
          onChange={(recoveryEmail) => {
            update({ recoveryEmail })
            setError(undefined)
          }}
          error={error}
        />
        <button type="submit" className="btn primary block" aria-disabled={pending}>
          {pending ? 'Sending…' : 'Send help'}
        </button>
      </form>
      <PendingStatus text={pending ? 'Sending…' : ''} />
      <FormNote text={notice} />
    </>
  )
}
