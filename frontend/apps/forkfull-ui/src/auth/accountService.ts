// The boundary between the sign-in screens and the account service. The backend
// does not exist yet, so every call reports that it is not connected. The screens
// show that message instead of pretending a sign-in, sign-up or check succeeded.
// Replace these bodies when the API lands; the screens need no other change.

export interface SignedInUser {
  handle: string
  name: string
}

export interface NotConnected {
  ok: false
  reason: 'not-connected'
}

export type ServiceResult = { ok: true } | NotConnected
export type SignInResult = { ok: true; user: SignedInUser } | NotConnected
export type HandleCheck = { ok: true; available: boolean } | NotConnected

export interface NewAccount {
  firstName: string
  lastName: string
  email: string
  handle: string
  password: string
  cuisines: string[]
}

const notConnected: NotConnected = { ok: false, reason: 'not-connected' }

export const accountService = {
  signIn: async (_identifier: string, _password: string): Promise<SignInResult> => notConnected,
  checkHandle: async (_handle: string): Promise<HandleCheck> => notConnected,
  createAccount: async (_account: NewAccount): Promise<ServiceResult> => notConnected,
  requestRecovery: async (_email: string): Promise<ServiceResult> => notConnected,
}
