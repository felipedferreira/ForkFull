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

// What a page does with a submit: send the values, or point at what needs fixing.
export interface SubmitHandlers<Values> {
  onSubmit: (values: Values) => Promise<void>
  onInvalid: () => void
}

// The first field, in page order, that has an error.
export function firstInvalid<F extends string>(
  fields: readonly F[],
  errorsOf: (field: F) => readonly unknown[] | undefined,
): F | undefined {
  return fields.find((field) => (errorsOf(field)?.length ?? 0) > 0)
}
