export const MIN_PASSWORD_LENGTH = 8

// Deliberately permissive: a syntactic check only, not a deliverability check.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const COMMON_PASSWORDS = new Set([
  'password',
  '12345678',
  '123456789',
  'qwertyui',
  'iloveyou',
  'password1',
  '11111111',
])

export function isNonEmpty(value: string): boolean {
  return value.trim().length > 0
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

export function isValidPassword(value: string): boolean {
  return value.length >= MIN_PASSWORD_LENGTH
}

// Returns a fix-it message, or null when the password is acceptable.
export function passwordProblem(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`
  if (COMMON_PASSWORDS.has(password.toLowerCase())) {
    return 'That password is too common. A short phrase works well.'
  }
  return null
}

export type StrengthLevel = 0 | 1 | 2 | 3 | 4

// 0 = empty, 1 = too short or weak, 4 = strong.
export function passwordStrength(password: string): StrengthLevel {
  if (!password) return 0
  if (password.length < MIN_PASSWORD_LENGTH) return 1
  let score = 1
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 16) score++
  return Math.min(score, 4) as StrengthLevel
}

const STRENGTH_TEXT = [
  'Use 8 or more characters.',
  'Thin. Add more characters.',
  'Getting there. A longer phrase helps.',
  'Good stock.',
  'Rich and strong.',
]

export function passwordStrengthText(password: string): string {
  if (!password) return STRENGTH_TEXT[0]
  const missing = MIN_PASSWORD_LENGTH - password.length
  if (missing > 0) return `${missing} more character${missing > 1 ? 's' : ''} needed.`
  return STRENGTH_TEXT[passwordStrength(password)]
}

export function normalizeHandle(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '')
}

// Format rules only. Availability is checked separately.
export function handleFormatProblem(handle: string): { message: string; bad: boolean } | null {
  if (!handle) return { message: '3 to 20 characters. Letters, numbers, dots, dashes and underscores.', bad: false }
  if (!/^[a-z0-9._-]+$/.test(handle)) {
    return { message: 'Use letters, numbers, dots, dashes and underscores only.', bad: true }
  }
  if (handle.length < 3) return { message: 'Keep going. Usernames need at least 3 characters.', bad: false }
  if (handle.length > 20) return { message: 'That is over 20 characters. Shorten it a little.', bad: true }
  if (/^[._-]|[._-]$/.test(handle)) return { message: 'Start and end with a letter or number.', bad: true }
  return null
}
