import { createContext, useContext } from 'react'
import type { usePending } from './steps/usePending'

// The account creation request, owned by SignUpLayout.
export const CreateRequestContext = createContext<ReturnType<typeof usePending> | null>(null)

export function useCreateRequest() {
  const request = useContext(CreateRequestContext)
  if (!request) throw new Error('useCreateRequest must be used inside SignUpLayout')
  return request
}
