// jest-axe ships no types. Only what the tests use is declared.
declare module 'jest-axe' {
  export function axe(html: Element | string): Promise<object>
  export const toHaveNoViolations: {
    toHaveNoViolations(results: object): { pass: boolean; message(): string }
  }
}
