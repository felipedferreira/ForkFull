import { CheckIcon } from '@radix-ui/react-icons'
import { Button, Link } from '@radix-ui/themes'
import { Navigate } from '@tanstack/react-router'
import { ToggleGroup } from 'radix-ui'
import { type FormEvent, useState } from 'react'

import { FormError } from '../../components/FormError'
import { FormField } from '../../components/FormField'
import { SubmitButton } from '../../components/SubmitButton'
import { usePending } from '../../forms/usePending'
import { useSession } from '../../session'
import { accountService, type Failure } from '../accountService'
import styles from '../Auth.module.css'
import { AccountPage } from '../components/AccountPage'
import { CUISINES } from '../cuisines'

const CUISINES_LABEL_ID = 'welcome-cuisines'

const FAILURE_TEXT: Record<Failure['reason'], string> = {
  'not-connected': "Saving your details isn't connected yet. You can skip this for now.",
  unavailable: "We couldn't save that. Nothing was lost, so try again.",
}

// Shown once, right after the account is created. Everything here is optional.
// Route: /welcome. Needs a logged-in cook.
export function WelcomePage() {
  const { user, finishWelcome } = useSession()
  const [name, setName] = useState('')
  const [cuisines, setCuisines] = useState<string[]>([])
  const [failure, setFailure] = useState<Failure['reason']>()
  const { pending, run, mounted } = usePending()

  if (!user) return <Navigate to="/sign-in" replace />

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      setFailure(undefined)
      const profile = { name: name.trim(), cuisines }
      // Nothing to save is the same as skipping.
      if (!profile.name && cuisines.length === 0) {
        finishWelcome()
        return
      }
      const result = await accountService.saveProfile(profile)
      if (!mounted.current) return
      if (result.ok) finishWelcome(profile.name)
      else setFailure(result.reason)
    })
  }

  const optional = <span className={styles.optional}>(optional)</span>

  return (
    <AccountPage title="Your page is ready" photo="paoDeQueijo" result>
      <p className={styles.address}>
        forkfull.com/<b>{user.handle}</b>
      </p>
      <form onSubmit={submit} noValidate>
        <FormField
          id="welcome-name"
          label={<>Your name {optional}</>}
          type="text"
          autoComplete="name"
          readOnly={pending}
          value={name}
          onChange={setName}
        />
        <div className="field">
          <span className="label" id={CUISINES_LABEL_ID}>
            What do you love to cook? {optional}
          </span>
          {/* A group, not Radix's default toolbar, so Tab reaches every cuisine. */}
          <ToggleGroup.Root
            type="multiple"
            role="group"
            rovingFocus={false}
            aria-labelledby={CUISINES_LABEL_ID}
            className={styles.chips}
            value={cuisines}
            onValueChange={setCuisines}
          >
            {CUISINES.map((cuisine) => {
              const chosen = cuisines.includes(cuisine)
              return (
                <ToggleGroup.Item key={cuisine} value={cuisine} asChild>
                  <Button
                    size="3"
                    radius="full"
                    variant={chosen ? 'soft' : 'outline'}
                    color={chosen ? undefined : 'gray'}
                    highContrast
                  >
                    {chosen ? <CheckIcon className="message-icon" aria-hidden="true" /> : null}
                    {cuisine}
                  </Button>
                </ToggleGroup.Item>
              )
            })}
          </ToggleGroup.Root>
        </div>
        <FormError text={failure && FAILURE_TEXT[failure]} />
        <SubmitButton pending={pending} pendingText="Saving…" retry={failure === 'unavailable'}>
          Save and start
        </SubmitButton>
      </form>
      <p className={styles.links}>
        <Link asChild underline="always" weight="bold">
          <button
            type="button"
            aria-disabled={pending}
            onClick={() => {
              if (!pending) finishWelcome()
            }}
          >
            Skip for now
          </button>
        </Link>
      </p>
    </AccountPage>
  )
}
