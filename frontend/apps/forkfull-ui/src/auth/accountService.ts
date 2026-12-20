// The boundary between the sign-in screens and the account service. The backend
// does not exist yet, so every call reports that it is not connected. The screens
// show that message instead of pretending a sign-in, sign-up or check succeeded.
// Replace these bodies when the API lands. Calls must not throw: report network
// and server errors as 'unavailable'.

export interface SignedInUser {
  handle: string
  name: string
}

export interface Failure {
  ok: false
  reason: 'not-connected' | 'unavailable'
}

export type SignInResult = { ok: true; user: SignedInUser } | { ok: false; reason: 'invalid-credentials' } | Failure
export type HandleCheck = { ok: true; available: boolean } | Failure
export type CreateAccountResult = { ok: true } | { ok: false; reason: 'email-taken' | 'handle-taken' } | Failure
// Success must not depend on whether an account uses the email.
export type RecoveryResult = { ok: true } | Failure

export interface NewAccount {
  firstName: string
  lastName: string
  email: string
  handle: string
  password: string
  cuisines: string[]
}

const notConnected: Failure = { ok: false, reason: 'not-connected' }

export const accountService = {
  signIn: async (_identifier: string, _password: string, _keepSignedIn: boolean): Promise<SignInResult> => notConnected,
  checkHandle: async (_handle: string): Promise<HandleCheck> => notConnected,
  createAccount: async (_account: NewAccount): Promise<CreateAccountResult> => notConnected,
  requestRecovery: async (_email: string): Promise<RecoveryResult> => notConnected,
}
