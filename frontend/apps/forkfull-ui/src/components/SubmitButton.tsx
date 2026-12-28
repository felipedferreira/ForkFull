import type { ReactNode } from 'react'

import { Button, VisuallyHidden } from '@radix-ui/themes'

interface SubmitButtonProps {
  children: ReactNode
  pending: boolean
  // Replaces the label while the request runs, and is read out by screen readers.
  pendingText: string
  // The last try failed in a way that trying again may fix.
  retry?: boolean
}

// Sends the form it is in. It stays focusable while pending, so the form must ignore a
// second submit (see usePending). Radix's own `loading` would disable it and lose focus.
export function SubmitButton({ children, pending, pendingText, retry = false }: SubmitButtonProps) {
  return (
    <>
      <Button type="submit" size="4" className="block" aria-disabled={pending}>
        {pending ? pendingText : retry ? 'Try again' : children}
      </Button>
      <VisuallyHidden role="status">{pending ? pendingText : ''}</VisuallyHidden>
    </>
  )
}
