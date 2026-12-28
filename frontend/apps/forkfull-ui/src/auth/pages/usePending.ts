import { useCallback, useEffect, useRef, useState } from 'react'

// Runs one request at a time. The ref blocks a second click before React
// re-renders. `mounted` tells a step whether the person is still on it.
export function usePending() {
  const [pending, setPending] = useState(false)
  const locked = useRef(false)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const run = useCallback(async (task: () => Promise<void>) => {
    if (locked.current) return
    locked.current = true
    setPending(true)
    try {
      await task()
    } finally {
      locked.current = false
      setPending(false)
    }
  }, [])

  return { pending, run, mounted }
}
