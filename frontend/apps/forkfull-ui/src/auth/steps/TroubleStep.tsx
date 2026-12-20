import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { FormField } from '../components/FormField'
import { accountService } from '../accountService'
import { useAuthDraft } from '../authDraft'
import { isValidEmail } from '../validation'
import { focusField } from './formErrors'
import { BackLink, NotConnectedNote, StepTitle } from './shared'

const EMAIL_ID = 'trouble-email'

// Password recovery. Route: /sign-in/trouble
export function TroubleStep() {
  const { draft, update } = useAuthDraft()
  const navigate = useNavigate()
  const [error, setError] = useState<string>()
  const [notice, setNotice] = useState<string>()

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const email = draft.recoveryEmail.trim().toLowerCase()
    if (!isValidEmail(email)) {
      setError('Enter the email you signed up with.')
      focusField(EMAIL_ID)
      return
    }
    update({ recoveryEmail: email })
    const result = await accountService.requestRecovery(email)
    if (!result.ok) {
      setNotice('Password recovery is not connected yet.')
      focusField(EMAIL_ID)
    }
  }

  return (
    <>
      <BackLink label="Back to sign in" onClick={() => navigate({ to: '/sign-in' })} />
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
        <button type="submit" className="btn primary block">
          Send help
        </button>
      </form>
      {notice ? <NotConnectedNote text={notice} /> : null}
    </>
  )
}
