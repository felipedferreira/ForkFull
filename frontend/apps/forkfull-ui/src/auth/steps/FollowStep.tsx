import { useState } from 'react'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-form'
import { useSession } from '../../session'
import { accountService } from '../accountService'
import { CUISINES } from '../cuisines'
import { useSignUpForm } from '../signUpForm'
import { handleFormatProblem } from '../validation'
import styles from '../Auth.module.css'
import { BackLink, NotConnectedNote, StepTitle } from './shared'

// Step 3 of sign-up. Route: /sign-up/feed. Needs the username step first.
export function FollowStep() {
  const form = useSignUpForm()
  const values = useStore(form.store, (state) => state.values)
  const { completeSignIn } = useSession()
  const navigate = useNavigate()
  const [notice, setNotice] = useState<string>()

  if (!values.email || handleFormatProblem(values.handle) !== null) {
    return <Navigate to="/sign-up/username" replace />
  }

  const toggleCuisine = (cuisine: string) =>
    form.setFieldValue('cuisines', (current) =>
      current.includes(cuisine) ? current.filter((item) => item !== cuisine) : [...current, cuisine],
    )

  const finish = async () => {
    const { firstName, lastName, email, handle, password, cuisines } = form.state.values
    const name = `${firstName} ${lastName}`.trim() || handle
    const result = await accountService.createAccount({ firstName, lastName, email, handle, password, cuisines })
    if (result.ok) {
      completeSignIn({ handle, name }, `Welcome to ForkFull, ${firstName || `@${handle}`}.`)
      return
    }
    setNotice('Creating your account is not connected yet.')
  }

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
      {notice ? <NotConnectedNote text={notice} /> : null}
      <div className={styles.row}>
        <button type="button" className="btn primary" onClick={finish}>
          See my feed
        </button>
        <button type="button" className="link" onClick={finish}>
          Skip for now
        </button>
      </div>
    </>
  )
}
