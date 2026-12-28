import { FormField, type FormFieldProps } from './FormField'

type EmailFieldProps = Omit<FormFieldProps, 'type' | 'label' | 'autoComplete' | 'autoCapitalize' | 'spellCheck' | 'placeholder'>

export function EmailField(props: EmailFieldProps) {
  return (
    <FormField
      {...props}
      label="Email"
      type="email"
      autoComplete="email"
      autoCapitalize="none"
      spellCheck={false}
      placeholder="you@example.com"
    />
  )
}
