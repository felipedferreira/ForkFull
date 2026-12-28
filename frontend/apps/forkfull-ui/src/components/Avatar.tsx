import { Avatar as RadixAvatar } from '@radix-ui/themes'

interface AvatarProps {
  name: string
  // Gives each cook their own color. Without it, the avatar is solid teal.
  handle?: string
  size: 'small' | 'large'
}

const SIZES = { small: '2', large: '4' } as const

// Each one needs its color file imported in index.css.
const COLORS = ['grass', 'tomato', 'amber', 'plum', 'sky'] as const

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

function colorFor(handle: string): (typeof COLORS)[number] {
  const sum = [...handle].reduce((total, char) => total + char.charCodeAt(0), 0)
  return COLORS[sum % COLORS.length]
}

// A cook's initials. Decoration only, so always show the name or username beside it.
export function Avatar({ name, handle, size }: AvatarProps) {
  return (
    <RadixAvatar
      aria-hidden="true"
      size={SIZES[size]}
      radius="full"
      variant={handle ? 'soft' : 'solid'}
      color={handle ? colorFor(handle) : undefined}
      fallback={initials(name)}
    />
  )
}
