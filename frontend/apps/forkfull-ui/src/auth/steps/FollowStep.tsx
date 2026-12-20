import { useState } from 'react'
import { Navigate, useNavigate } from '@tanstack/react-router'
import { useSession } from '../../session'
import { accountService } from '../accountService'
import { useAuthDraft } from '../authDraft'
import { CUISINES } from '../cuisines'
import { handleFormatProblem } from '../validation'
import styles from '../Auth.module.css'
import { BackLink, NotConnectedNote, StepTitle } from './shared'

// Step 3 of sign-up. Route: /sign-up/feed. Needs the username step first.
export function FollowStep() {
  const { draft, toggleCuisine } = useAuthDraft()
  const { completeSignIn } = useSession()
  const navigate = useNavigate()
  const [notice, setNotice] = useState<string>()

  if (!draft.email || handleFormatProblem(draft.handle) !== null) {
    return <Navigate to="/sign-up/username" replace />
  }

  const finish = async () => {
    const name = `${draft.firstName} ${draft.lastName}`.trim() || draft.handle
    const result = await accountService.createAccount({
      firstName: draft.firstName,
      lastName: draft.lastName,
      email: draft.email,
      handle: draft.handle,
      password: draft.password,
      cuisines: [...draft.cuisines],
    })
    if (result.ok) {
      completeSignIn({ handle: draft.handle, name }, `Welcome to ForkFull, ${draft.firstName || `@${draft.handle}`}.`)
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
            aria-pressed={draft.cuisines.has(cuisine)}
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
