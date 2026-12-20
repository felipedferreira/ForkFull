// Initials and a stable avatar tint for a name or handle.

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

// A stable tint per handle, from the --tint-1..5 tokens.
export function tintFor(handle: string): string {
  const sum = [...handle].reduce((total, char) => total + char.charCodeAt(0), 0)
  return `var(--tint-${(sum % 5) + 1})`
}
