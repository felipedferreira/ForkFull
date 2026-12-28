import { Button } from '@radix-ui/themes'
import { useState } from 'react'

import { FormField, type FormFieldProps } from './FormField'

type PasswordFieldProps = Omit<FormFieldProps, 'type' | 'end' | 'children'>

export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField
      {...props}
      type={visible ? 'text' : 'password'}
      autoCapitalize="none"
      spellCheck={false}
      end={
        <Button
          type="button"
          variant="ghost"
          size="3"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((shown) => !shown)}
        >
          {visible ? 'Hide' : 'Show'}
        </Button>
      }
    />
  )
}
