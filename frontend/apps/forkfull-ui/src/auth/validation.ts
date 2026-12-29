import { RESERVED_HANDLES } from './reservedHandles'

export const MIN_PASSWORD_LENGTH = 8

// Deliberately permissive: a syntactic check only, not a deliverability check.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const EMAIL_PROBLEM = 'Enter an email like name@example.com.'

// The backend must refuse all of these too: common-passwords.txt in the Accounts module.
const COMMON_PASSWORDS = new Set([
  'password',
  '12345678',
  '123456789',
  'qwertyui',
  'iloveyou',
  'password1',
  '11111111',
  'p@ssw0rd',
])

export const MAX_NAME_LENGTH = 50

// The form of a name that is checked and sent: no surrounding spaces, accents composed.
export function normalizeName(value: string): string {
  return value.trim().normalize('NFC')
}

// Any alphabet and punctuation is fine. Length is counted in code points, not UTF-16 units.
// `bad` is false while the name is only missing, so typing shows no error.
export function nameProblem(value: string, label: 'first name' | 'last name'): { message: string; bad: boolean } | null {
  const name = normalizeName(value)
  if (!name) return { message: `Enter your ${label}.`, bad: false }
  if ([...name].length > MAX_NAME_LENGTH) return { message: `Use ${MAX_NAME_LENGTH} characters or fewer.`, bad: true }
  return null
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

// Returns a fix-it message, or null when the password is acceptable. The backend has the same rules,
// in AccountsModule.cs. Common passwords come before missing characters: telling "password" to add
// a number and a symbol would invite "password1!".
export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  if (COMMON_PASSWORDS.has(password.toLowerCase())) return 'That password is easy to guess. Try random words with a number and a symbol.'
  const hasNumber = /[0-9]/.test(password)
  const hasSymbol = /[^A-Za-z0-9]/.test(password)
  if (!hasNumber && !hasSymbol) return 'Add a number and a symbol, like ! or ?.'
  if (!hasNumber) return 'Add a number.'
  if (!hasSymbol) return 'Add a symbol, like ! or ?.'
  return null
}

export function normalizeHandle(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '')
}

// Format rules and reserved names only. Availability is checked separately.
// `bad` is false while the username is only unfinished, so typing shows no error.
export function handleProblem(handle: string): { message: string; bad: boolean } | null {
  if (!handle) return { message: 'Choose a username.', bad: false }
  if (!/^[a-z0-9._-]+$/.test(handle)) {
    return { message: 'Use lowercase letters, numbers, dots, dashes and underscores only.', bad: true }
  }
  if (handle.length > 20) return { message: 'Use 20 characters or fewer.', bad: true }
  if (/^[._-]/.test(handle)) return { message: 'Start with a letter or number.', bad: true }
  if (handle.length < 3) return { message: 'Use at least 3 characters.', bad: false }
  if (/[._-]$/.test(handle)) return { message: 'End with a letter or number.', bad: false }
  if (RESERVED_HANDLES.has(handle)) return { message: "That username can't be used. Try another.", bad: true }
  return null
}
