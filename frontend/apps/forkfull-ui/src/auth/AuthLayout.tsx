import { useEffect, useRef } from 'react'
import { Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { ThemeToggle } from '../components/ThemeToggle'
import noodleBowl from '../assets/noodle-bowl.svg'
import { AuthDraftContext, useAuthDraftState } from './authDraft'
import styles from './Auth.module.css'

// The shared frame for every sign-in page: the back link, the theme toggle,
// the step content and the illustration. The draft lives here, so it survives
// moving between steps.
export function AuthLayout() {
  const store = useAuthDraftState()
  // The resolved path changes once the new step is on screen; the location changes before that.
  const pathname = useRouterState({ select: (state) => state.resolvedLocation?.pathname })
  const navigate = useNavigate()
  const mainRef = useRef<HTMLElement>(null)

  // On every step change, go to the top and focus the first invalid or first field,
  // or the heading when the step has no field.
  useEffect(() => {
    window.scrollTo(0, 0)
    const main = mainRef.current
    if (!main) return
    // A field that arrives with an error comes first.
    const field =
      main.querySelector<HTMLElement>("input[aria-invalid='true']") ??
      main.querySelector<HTMLElement>("input:not([type='checkbox'])")
    ;(field ?? main.querySelector<HTMLElement>('h2'))?.focus()
  }, [pathname])

  return (
    <AuthDraftContext.Provider value={store}>
      <div className={`${styles.auth} ${styles.page}`}>
        <div className={styles.authForm}>
          <div className={styles.authBar}>
            <button type="button" className="link" onClick={() => navigate({ to: '/' })}>
              ← Back to home
            </button>
            <ThemeToggle />
          </div>
          <main className={styles.inner} ref={mainRef}>
            <Outlet />
          </main>
        </div>
        <aside className={styles.aside} aria-hidden="true">
          <img src={noodleBowl} alt="" width={400} height={480} />
        </aside>
      </div>
    </AuthDraftContext.Provider>
  )
}
