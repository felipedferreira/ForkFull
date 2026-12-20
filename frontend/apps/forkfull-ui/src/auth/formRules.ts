// Helpers shared by the sign-in and sign-up forms (see signInForm.ts and signUpForm.ts).

type Check = (value: string) => string | undefined

// A field rule. The same check runs on each change and on submit, so an error
// clears or updates as the person types once they have tried to continue.
export const rule = (check: Check) => ({
  onChange: ({ value }: { value: string }) => check(value),
  onSubmit: ({ value }: { value: string }) => check(value),
})

// Shows a field's first error only once the person has tried to continue this step.
export function visibleError(errors: readonly unknown[], attempted: boolean): string | undefined {
  return attempted && errors.length > 0 ? String(errors[0]) : undefined
}

// Runs the given fields' rules as a submit would, and returns the first invalid field.
export async function firstInvalid<F extends string>(
  fields: readonly F[],
  validate: (field: F) => unknown[] | Promise<unknown[]>,
): Promise<F | undefined> {
  let first: F | undefined
  for (const field of fields) {
    const errors = await validate(field)
    if (errors.length > 0 && first === undefined) first = field
  }
  return first
}
