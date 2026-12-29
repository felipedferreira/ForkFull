import { Avatar as RadixAvatar } from '@radix-ui/themes'

interface AvatarProps {
  firstName: string
  lastName: string
  // Gives each cook their own color. Without it, the avatar is solid teal.
  handle?: string
  size: 'small' | 'large'
}

const SIZES = { small: '2', large: '4' } as const

// Each one needs its color file imported in index.css.
const COLORS = ['grass', 'tomato', 'amber', 'plum', 'sky'] as const

// The first letter of each name. A name can have spaces, so it is not split.
function initials(firstName: string, lastName: string): string {
  return [firstName, lastName]
    .map((name) => [...name.normalize('NFC')][0] ?? '')
    .join('')
    .toUpperCase()
}

function colorFor(handle: string): (typeof COLORS)[number] {
  const sum = [...handle].reduce((total, char) => total + char.charCodeAt(0), 0)
  return COLORS[sum % COLORS.length]
}

// A cook's initials. Decoration only, so always show the name or username beside it.
export function Avatar({ firstName, lastName, handle, size }: AvatarProps) {
  return (
    <RadixAvatar
      aria-hidden="true"
      size={SIZES[size]}
      radius="full"
      variant={handle ? 'soft' : 'solid'}
      color={handle ? colorFor(handle) : undefined}
      fallback={initials(firstName, lastName)}
    />
  )
}
