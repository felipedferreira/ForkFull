import { Theme } from '@radix-ui/themes'
import { RouterProvider } from '@tanstack/react-router'
import { Toast } from 'radix-ui'
import { useCallback, useState } from 'react'

import type { SignedInUser } from './auth/accountService'

import { router } from './router'
import { SessionContext } from './session'
import { useTheme } from './theme/useTheme'

const TOAST_MS = 4200

interface ToastMessage {
  id: number
  text: string
}

function App() {
  const theme = useTheme()
  const [user, setUser] = useState<SignedInUser | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const showToast = useCallback((text: string) => setToast({ id: Date.now(), text }), [])

  const completeSignIn = useCallback(
    (nextUser: SignedInUser) => {
      setUser(nextUser)
      showToast(`Logged in as @${nextUser.handle}.`)
      void router.navigate({ to: '/' })
    },
    [showToast],
  )

  const startWelcome = useCallback((nextUser: SignedInUser) => {
    setUser(nextUser)
    void router.navigate({ to: '/welcome', replace: true })
  }, [])

  const finishWelcome = useCallback(
    (name?: string) => {
      if (!user) return
      if (name) setUser({ ...user, name })
      showToast(`Welcome to ForkFull, ${name || `@${user.handle}`}.`)
      void router.navigate({ to: '/', replace: true })
    },
    [showToast, user],
  )

  const signOut = useCallback(() => {
    setUser(null)
    showToast("You're logged out. See you soon!")
    void router.navigate({ to: '/sign-in' })
  }, [showToast])

  return (
    <Theme accentColor="teal" grayColor="sage" appearance={theme}>
      <SessionContext.Provider value={{ user, completeSignIn, startWelcome, finishWelcome, signOut }}>
        <Toast.Provider duration={TOAST_MS} swipeDirection="down">
          <RouterProvider router={router} />
          {/* The key makes each message a new toast, so a repeat is announced too. */}
          {toast ? (
            <Toast.Root key={toast.id} type="background" className="toast">
              <Toast.Description>{toast.text}</Toast.Description>
            </Toast.Root>
          ) : null}
          <Toast.Viewport className="toasts" />
        </Toast.Provider>
      </SessionContext.Provider>
    </Theme>
  )
}

export default App
