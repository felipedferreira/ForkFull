import { flushSync } from 'react-dom'

// Focuses a field so screen readers read its label, value and error.
// If it already has focus, blur first: re-focusing makes the new error heard.
export function focusField(id: string): void {
  const field = document.getElementById(id)
  if (!field) return
  if (document.activeElement === field) field.blur()
  field.focus()
}

// Validates on submit, shows every error and focuses the first invalid field.
export function reportErrors<T extends string>(
  errors: Partial<Record<T, string>>,
  order: readonly T[],
  setErrors: (errors: Partial<Record<T, string>>) => void,
  idFor: (field: T) => string,
): boolean {
  flushSync(() => setErrors(errors))
  const first = order.find((field) => errors[field])
  if (first) focusField(idFor(first))
  return first !== undefined
}
