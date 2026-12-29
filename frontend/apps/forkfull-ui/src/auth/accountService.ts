// The boundary between the account screens and the account service. The backend
// does not exist yet, so every call reports that it is not connected. The screens
// show that message instead of pretending a log-in, sign-up or check succeeded.
// Replace these bodies when the API lands. Calls must not throw: report network
// and server errors as 'unavailable'.

export interface SignedInUser {
  handle: string
  firstName: string
  lastName: string
}

export interface Failure {
  ok: false
  reason: 'not-connected' | 'unavailable'
}

export type SignInResult = { ok: true; user: SignedInUser } | { ok: false; reason: 'invalid-credentials' } | Failure
// Suggestions are free usernames close to the one that was asked for. The list can be empty.
export type HandleCheck = { ok: true; available: true } | { ok: true; available: false; suggestions: string[] } | Failure
// Success also logs the cook in.
export type CreateAccountResult =
  | { ok: true }
  | { ok: false; reason: 'email-taken' }
  | { ok: false; reason: 'handle-taken'; suggestions: string[] }
  | Failure
export type SaveProfileResult = { ok: true } | Failure
// Success must not depend on whether an account uses the email.
export type RecoveryResult = { ok: true } | Failure

export interface NewAccount {
  firstName: string
  lastName: string
  email: string
  handle: string
  password: string
}

// What a cook can add after the account exists. An empty list means they left it out.
export interface Profile {
  cuisines: string[]
}

const notConnected: Failure = { ok: false, reason: 'not-connected' }

export const accountService = {
  signIn: async (_identifier: string, _password: string, _keepSignedIn: boolean): Promise<SignInResult> => notConnected,
  checkHandle: async (_handle: string): Promise<HandleCheck> => notConnected,
  createAccount: async (_account: NewAccount): Promise<CreateAccountResult> => notConnected,
  saveProfile: async (_profile: Profile): Promise<SaveProfileResult> => notConnected,
  requestRecovery: async (_email: string): Promise<RecoveryResult> => notConnected,
}
