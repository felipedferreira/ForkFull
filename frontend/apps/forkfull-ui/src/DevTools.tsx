import { TanStackDevtools } from '@tanstack/react-devtools'
import { formDevtoolsPlugin } from '@tanstack/react-form-devtools'

const plugins = [formDevtoolsPlugin()]

// The TanStack panel, showing the state of every form on the page. Development only: see main.tsx.
export default function DevTools() {
  return <TanStackDevtools plugins={plugins} />
}
