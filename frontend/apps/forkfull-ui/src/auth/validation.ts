import { RESERVED_HANDLES } from './reservedHandles'

export const MIN_PASSWORD_LENGTH = 8

// Deliberately permissive: a syntactic check only, not a deliverability check.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const EMAIL_PROBLEM = 'Enter an email like name@example.com.'

export const MAX_NAME_LENGTH = 50

// The API applies the same name rules, in RegisterRules.cs. Change both together.
// Control and format characters, such as zero-width spaces and direction overrides. The tab and the
// two joiners (U+200C, U+200D) stay: some scripts need the joiners.
const HIDDEN_IN_NAMES = /(?![\t\u200C\u200D])[\p{Cc}\p{Cf}]/gu
const BLANK_NAME = /^[\s\u200C\u200D]*$/

// The form of a name that is checked and sent: no hidden characters or surrounding spaces, accents composed.
export function normalizeName(value: string): string {
  const name = value.replace(HIDDEN_IN_NAMES, '').trim().normalize('NFC')
  return BLANK_NAME.test(name) ? '' : name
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
// in AccountsModule.cs.
export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  if (/\s/.test(password)) return 'Use no spaces.'
  const hasNumber = /[0-9]/.test(password)
  const hasSymbol = /[^A-Za-z0-9\s]/.test(password)
  if (!hasNumber && !hasSymbol) return 'Add a number and a symbol, like ! or ?.'
  if (!hasNumber) return 'Add a number.'
  if (!hasSymbol) return 'Add a symbol, like ! or ?.'
  return null
}

// Only lowercases. Spaces stay, so the format check refuses them instead of hiding them.
export function normalizeHandle(value: string): string {
  return value.toLowerCase()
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
