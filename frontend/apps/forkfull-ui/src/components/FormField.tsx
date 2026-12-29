import type { ReactNode, Ref } from 'react'

import { CheckIcon, ExclamationTriangleIcon } from '@radix-ui/react-icons'
import { TextField, VisuallyHidden } from '@radix-ui/themes'

type InputProps = Omit<TextField.RootProps, 'id' | 'value' | 'onChange' | 'className' | 'children' | 'size'>

export interface FormFieldProps extends InputProps {
  id: string
  // The input itself, so a page can move focus to it.
  ref?: Ref<HTMLInputElement>
  label: ReactNode
  value: string
  onChange: (value: string) => void
  // One message shows at a time: the error, else the success, else the hint.
  error?: ReactNode
  success?: ReactNode
  hint?: ReactNode
  // Read out when it changes, for a check that finishes while typing. Give it settled
  // results only, so it does not speak on every key.
  announce?: string
  // Rendered inside the field, after the input (for example a Show button).
  end?: ReactNode
  // Rendered after the message (for example suggestions).
  children?: ReactNode
}

// A Radix text field with what Radix leaves out: a label and a message tied to the input.
export function FormField({
  id,
  label,
  value,
  onChange,
  error,
  success,
  hint,
  announce,
  end,
  children,
  ...inputProps
}: FormFieldProps) {
  const messageId = error || success || hint ? `${id}-message` : undefined
  // A page can also describe the input with text of its own, such as a hint two fields share.
  const describedBy = [inputProps['aria-describedby'], messageId].filter(Boolean).join(' ') || undefined

  let message: ReactNode = null
  if (error) {
    message = (
      <p id={messageId} className="err">
        <ExclamationTriangleIcon className="message-icon" aria-hidden="true" />
        <span>{error}</span>
      </p>
    )
  } else if (success) {
    message = (
      <p id={messageId} className="ok">
        <CheckIcon className="message-icon" aria-hidden="true" />
        <span>{success}</span>
      </p>
    )
  } else if (hint) {
    message = (
      <p id={messageId} className="hint">
        {hint}
      </p>
    )
  }

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <TextField.Root
        {...inputProps}
        id={id}
        size="3"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        data-valid={success ? true : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      >
        {end ? <TextField.Slot side="right">{end}</TextField.Slot> : null}
      </TextField.Root>
      {message}
      {announce === undefined ? null : <VisuallyHidden role="status">{announce}</VisuallyHidden>}
      {children}
    </div>
  )
}
