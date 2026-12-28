import { useEffect, useState } from 'react'

import { accountService, type HandleCheck } from './accountService'
import { handleProblem } from './validation'

const CHECK_DELAY_MS = 450

// Asks whether a username is free once the person stops typing. Returns the answer
// for the current username, or null while there is none.
export function useHandleCheck(handle: string): HandleCheck | null {
  const [checked, setChecked] = useState<{ handle: string; result: HandleCheck } | null>(null)
  const usable = handleProblem(handle) === null

  useEffect(() => {
    if (!usable) return
    let active = true
    const timer = window.setTimeout(async () => {
      const result = await accountService.checkHandle(handle)
      if (active) setChecked({ handle, result })
    }, CHECK_DELAY_MS)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [handle, usable])

  return usable && checked?.handle === handle ? checked.result : null
}
