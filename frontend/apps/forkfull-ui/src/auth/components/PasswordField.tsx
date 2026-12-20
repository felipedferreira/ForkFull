import { useState } from 'react'
import { passwordStrength, passwordStrengthText } from '../validation'
import { FormField, type FormFieldProps } from './FormField'
import styles from '../Auth.module.css'

interface PasswordFieldProps extends Omit<FormFieldProps, 'type' | 'end' | 'children' | 'hint'> {
  // Accessible name of the Show button, for example "Show password".
  revealLabel?: string
  // Show the strength meter and its text, for new passwords.
  meter?: boolean
}

export function PasswordField({ revealLabel = 'Show password', meter = false, ...fieldProps }: PasswordFieldProps) {
  // Each field reveals independently.
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...fieldProps}
      type={visible ? 'text' : 'password'}
      hint={meter ? passwordStrengthText(fieldProps.value) : undefined}
      end={
        <button
          type="button"
          className="reveal"
          aria-pressed={visible}
          aria-label={revealLabel}
          onClick={() => setVisible((shown) => !shown)}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      }
    >
      {meter ? (
        <div className={styles.meter} data-level={passwordStrength(fieldProps.value)} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
      ) : null}
    </FormField>
  )
}
