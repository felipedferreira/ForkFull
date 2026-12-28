import { Outlet, useRouterState } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'

import styles from './Auth.module.css'
import { AuthDraftContext, useAuthDraftState } from './authDraft'

// Wraps every account page: the look, the shared email and the focus rules.
// Each page draws its own frame with AccountPage.
export function AuthLayout() {
  const store = useAuthDraftState()
  // The resolved path changes once the new page is on screen; the location changes before that.
  const pathname = useRouterState({ select: (state) => state.resolvedLocation?.pathname })
  const mainRef = useRef<HTMLElement>(null)

  // On every page change, go to the top and focus the first field. Pages that report
  // something, or have no field, focus their title instead.
  useEffect(() => {
    window.scrollTo(0, 0)
    const main = mainRef.current
    const target =
      main?.querySelector<HTMLElement>('h1[data-initial-focus]') ??
      main?.querySelector<HTMLElement>("input:not([type='checkbox'])") ??
      main?.querySelector<HTMLElement>('h1')
    target?.focus()
  }, [pathname])

  return (
    <AuthDraftContext.Provider value={store}>
      <main className={styles.page} ref={mainRef}>
        <Outlet />
      </main>
    </AuthDraftContext.Provider>
  )
}
