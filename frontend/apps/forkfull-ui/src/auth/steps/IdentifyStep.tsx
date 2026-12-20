import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSession } from '../../session'
import { FormField } from '../components/FormField'
import { PasswordField } from '../components/PasswordField'
import { accountService } from '../accountService'
import { useAuthDraft } from '../authDraft'
import { isValidEmail } from '../validation'
import styles from '../Auth.module.css'
import { focusField, reportErrors } from './formErrors'
import { NotConnectedNote, StepTitle } from './shared'

type Field = 'ident' | 'password'
const ORDER: readonly Field[] = ['ident', 'password']
const ids: Record<Field, string> = { ident: 'signin-ident', password: 'signin-password' }

// One combined sign-in: identity and password together. Route: /sign-in
export function IdentifyStep() {
  const { draft, update } = useAuthDraft()
  const { completeSignIn } = useSession()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [keepSignedIn, setKeepSignedIn] = useState(true)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [notice, setNotice] = useState<string>()

  const goToTrouble = () => {
    const ident = draft.ident.trim()
    if (!draft.recoveryEmail && ident.includes('@')) update({ recoveryEmail: ident.toLowerCase() })
    navigate({ to: '/sign-in/trouble' })
  }

  const goToCreate = () => {
    const ident = draft.ident.trim()
    if (!draft.email && ident.includes('@')) update({ email: ident.toLowerCase() })
    navigate({ to: '/sign-up' })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const ident = draft.ident.trim()
    const found: Partial<Record<Field, string>> = {}
    if (!ident) found.ident = 'Enter your email or username.'
    else if (ident.includes('@') && !isValidEmail(ident)) found.ident = 'That email looks incomplete. Check for a typo.'
    if (!password) found.password = 'Enter your password.'
    if (reportErrors(found, ORDER, setErrors, (field) => ids[field])) return

    const result = await accountService.signIn(ident, password)
    if (result.ok) {
      completeSignIn(result.user, `Signed in as @${result.user.handle}.`)
      return
    }
    setNotice('Sign-in is not connected yet.')
    focusField(ids.password)
  }

  return (
    <>
      <StepTitle title="Welcome to ForkFull" subtitle="Sign in with your email or username and password." />
      <form onSubmit={submit} noValidate>
        <FormField
          id={ids.ident}
          label="Email or username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          value={draft.ident}
          onChange={(ident) => {
            update({ ident })
            if (errors.ident) setErrors({ ...errors, ident: undefined })
          }}
          error={errors.ident}
        />
        <PasswordField
          id={ids.password}
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(value) => {
            setPassword(value)
            if (errors.password) setErrors({ ...errors, password: undefined })
          }}
          error={errors.password}
        />
        <label className={styles.check}>
          <input type="checkbox" checked={keepSignedIn} onChange={(event) => setKeepSignedIn(event.target.checked)} />
          Keep me signed in on this device
        </label>
        <button type="submit" className="btn primary block">
          Sign in
        </button>
      </form>
      {notice ? <NotConnectedNote text={notice} /> : null}
      <div className={styles.row}>
        <button type="button" className="link" onClick={goToTrouble}>
          Trouble signing in?
        </button>
        <button type="button" className="link" onClick={goToCreate}>
          Create an account
        </button>
      </div>
      <p className={styles.fine}>By continuing you agree to the Terms and Privacy Policy.</p>
    </>
  )
}
