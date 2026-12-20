import { useState, type FormEvent } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useSession } from '../../session'
import { FormField } from '../components/FormField'
import { PasswordField } from '../components/PasswordField'
import { accountService } from '../accountService'
import { useAuthDraft } from '../authDraft'
import { firstInvalid, visibleError } from '../formRules'
import { useSignInForm, signInRules, type SignInField } from '../signInForm'
import styles from '../Auth.module.css'
import { focusField } from './formErrors'
import { FormNote, PendingStatus, StepTitle, UNAVAILABLE_TEXT } from './shared'
import { usePending } from './usePending'

const STEP_FIELDS: readonly SignInField[] = ['ident', 'password']
const ids: Record<'ident' | 'password', string> = { ident: 'signin-ident', password: 'signin-password' }

// One combined sign-in: identity and password together. Route: /sign-in
export function IdentifyStep() {
  const form = useSignInForm()
  const { draft, update } = useAuthDraft()
  const { completeSignIn } = useSession()
  const navigate = useNavigate()
  const [attempted, setAttempted] = useState(false)
  const [notice, setNotice] = useState<string>()
  const { pending, run, mounted } = usePending()

  // The recovery and sign-up pages start from what was typed here.
  const goToTrouble = () => {
    const ident = form.getFieldValue('ident').trim()
    if (!draft.recoveryEmail && ident.includes('@')) update({ recoveryEmail: ident.toLowerCase() })
    navigate({ to: '/sign-in/trouble' })
  }

  const goToCreate = () => {
    const ident = form.getFieldValue('ident').trim()
    if (!draft.email && ident.includes('@')) update({ email: ident.toLowerCase() })
    navigate({ to: '/sign-up' })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      setAttempted(true)
      setNotice(undefined)
      form.setFieldValue('ident', form.getFieldValue('ident').trim())

      const invalid = await firstInvalid(STEP_FIELDS, (field) => form.validateField(field, 'submit'))
      if (invalid) {
        focusField(ids[invalid as keyof typeof ids])
        return
      }

      const { ident, password, keepSignedIn } = form.state.values
      const result = await accountService.signIn(ident, password, keepSignedIn)
      if (result.ok) {
        completeSignIn(result.user, `Signed in as @${result.user.handle}.`)
        return
      }
      if (!mounted.current) return
      setNotice(
        {
          'not-connected': 'Sign-in is not connected yet.',
          'invalid-credentials':
            "That email or username and password don't match. Try again, or use Trouble signing in?",
          unavailable: UNAVAILABLE_TEXT,
        }[result.reason],
      )
      focusField(ids.password)
    })
  }

  return (
    <>
      <StepTitle title="Welcome to ForkFull" subtitle="Sign in with your email or username and password." />
      <form onSubmit={submit} noValidate>
        <form.Field name="ident" validators={signInRules.ident}>
          {(field) => (
            <FormField
              id={ids.ident}
              label="Email or username"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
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
              label="Password"
              autoComplete="current-password"
              value={field.state.value}
              onChange={field.handleChange}
              error={visibleError(field.state.meta.errors, attempted)}
            />
          )}
        </form.Field>
        <form.Field name="keepSignedIn">
          {(field) => (
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={field.state.value}
                onChange={(event) => field.handleChange(event.target.checked)}
              />
              Keep me signed in on this device
            </label>
          )}
        </form.Field>
        <button type="submit" className="btn primary block" aria-disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <PendingStatus text={pending ? 'Signing in…' : ''} />
      <FormNote text={notice} />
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
