import { MoonIcon, SunIcon } from '@radix-ui/react-icons'
import { IconButton } from '@radix-ui/themes'

import { setTheme, useTheme } from '../theme/useTheme'

export function ThemeToggle() {
  const theme = useTheme()
  const dark = theme === 'dark'
  const Icon = dark ? MoonIcon : SunIcon
  return (
    <IconButton
      type="button"
      variant="ghost"
      color="gray"
      highContrast
      size="4"
      // Radix pulls ghost buttons into the space around them. Here that would overlap the next control.
      style={{ margin: 0 }}
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={dark ? 'Dark mode is on. Switch to light mode' : 'Light mode is on. Switch to dark mode'}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <Icon width="20" height="20" aria-hidden="true" />
    </IconButton>
  )
}
