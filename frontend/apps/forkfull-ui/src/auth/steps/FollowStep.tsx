import { useState } from 'react'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-form'
import { useSession } from '../../session'
import { accountService } from '../accountService'
import { useCreateRequest } from '../createRequest'
import { CUISINES } from '../cuisines'
import { useSignUpForm } from '../signUpForm'
import { handleFormatProblem } from '../validation'
import styles from '../Auth.module.css'
import { BackLink, FormNote, PendingStatus, StepTitle, UNAVAILABLE_TEXT } from './shared'
import { usePending } from './usePending'

// Step 3 of sign-up. Route: /sign-up/feed. Needs the username step first.
export function FollowStep() {
  const form = useSignUpForm()
  const values = useStore(form.store, (state) => state.values)
  const { completeSignIn } = useSession()
  const navigate = useNavigate()
  const [notice, setNotice] = useState<string>()
  // Which button started the request.
  const [pressed, setPressed] = useState<'finish' | 'skip'>('finish')
  const { pending, run } = useCreateRequest()
  // Whether this visit to the step is still on screen.
  const { mounted } = usePending()

  if (!values.email || handleFormatProblem(values.handle) !== null) {
    return <Navigate to="/sign-up/username" replace />
  }

  const toggleCuisine = (cuisine: string) =>
    form.setFieldValue('cuisines', (current) =>
      current.includes(cuisine) ? current.filter((item) => item !== cuisine) : [...current, cuisine],
    )

  const finish = (button: 'finish' | 'skip') =>
    run(async () => {
      setPressed(button)
      setNotice(undefined)
      const { firstName, lastName, email, handle, password, cuisines } = form.state.values
      const name = `${firstName} ${lastName}`.trim() || handle
      const result = await accountService.createAccount({ firstName, lastName, email, handle, password, cuisines })
      if (result.ok) {
        completeSignIn({ handle, name }, `Welcome to ForkFull, ${firstName || `@${handle}`}.`)
        return
      }
      if (!mounted.current) return
      // The step that owns the field shows the error.
      if (result.reason === 'email-taken') {
        form.setFieldValue('takenEmail', email)
        void navigate({ to: '/sign-up' })
        return
      }
      if (result.reason === 'handle-taken') {
        form.setFieldValue('takenHandle', handle)
        void navigate({ to: '/sign-up/username' })
        return
      }
      setNotice(result.reason === 'unavailable' ? UNAVAILABLE_TEXT : 'Creating your account is not connected yet.')
    })

  const creating = 'Creating account…'

  return (
    <>
      <BackLink label="Back" onClick={() => navigate({ to: '/sign-up/username' })} />
      <StepTitle eyebrow="Step 3 of 3 · Your feed" title="Stock your feed" subtitle="Pick what you like to cook." />
      <div className={styles.chips} role="group" aria-label="What you like to cook">
        {CUISINES.map((cuisine) => (
          <button
            key={cuisine}
            type="button"
            className="chip"
            aria-pressed={values.cuisines.includes(cuisine)}
            onClick={() => toggleCuisine(cuisine)}
          >
            {cuisine}
          </button>
        ))}
      </div>
      <PendingStatus text={pending ? creating : ''} />
      <FormNote text={notice} />
      <div className={styles.row}>
        <button type="button" className="btn primary" aria-disabled={pending} onClick={() => finish('finish')}>
          {pending && pressed === 'finish' ? creating : 'See my feed'}
        </button>
        <button type="button" className="link" aria-disabled={pending} onClick={() => finish('skip')}>
          {pending && pressed === 'skip' ? creating : 'Skip for now'}
        </button>
      </div>
    </>
  )
}
