// Focuses a field so screen readers read its label, value and error.
// If it already has focus, blur first: re-focusing makes the new error heard.
export function focusField(field: HTMLElement | null): void {
  if (!field) return
  if (document.activeElement === field) field.blur()
  field.focus()
}
