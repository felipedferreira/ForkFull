// Thrown by a form's submit handler once it has shown the person what went wrong,
// so TanStack Form records a failed attempt instead of a successful one.
export class SubmitRefused extends Error {
  // Shown in the devtools' submission history, which leaves out an error's message.
  readonly reason: string

  constructor(reason: string) {
    super(reason)
    this.reason = reason
  }
}

// Submits through TanStack Form. Refusals are already on screen, so they stop here.
export async function submitForm(form: { handleSubmit: () => Promise<void> }): Promise<void> {
  try {
    await form.handleSubmit()
  } catch (error) {
    if (!(error instanceof SubmitRefused)) throw error
  }
}
