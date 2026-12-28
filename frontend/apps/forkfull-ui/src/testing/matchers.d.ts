// The matcher that vitest.setup.ts adds to expect.
import 'vitest'

declare module 'vitest' {
  interface Assertion<R, T> {
    toHaveNoViolations(): R
  }
}
