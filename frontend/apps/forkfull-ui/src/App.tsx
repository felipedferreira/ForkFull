import { useCallback, useState } from 'react'
import { RouterProvider } from '@tanstack/react-router'
import type { SignedInUser } from './auth/accountService'
import { router } from './router'
import { SessionContext } from './session'
import { Toast, type ToastMessage } from './components/Toast'

function App() {
  const [user, setUser] = useState<SignedInUser | null>(null)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const showToast = useCallback((text: string) => setToast({ id: Date.now(), text }), [])

  const completeSignIn = useCallback(
    (nextUser: SignedInUser, message: string) => {
      setUser(nextUser)
      showToast(message)
      void router.navigate({ to: '/' })
    },
    [showToast],
  )

  const signOut = useCallback(() => {
    setUser(null)
    showToast('Signed out.')
  }, [showToast])

  return (
    <SessionContext.Provider value={{ user, completeSignIn, signOut }}>
      <RouterProvider router={router} />
      <Toast message={toast} />
    </SessionContext.Provider>
  )
}

export default App
