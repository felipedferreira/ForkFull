import type { InputHTMLAttributes, ReactNode } from 'react'

type NativeInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'value' | 'onChange' | 'className'>

export interface FormFieldProps extends NativeInputProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  hint?: ReactNode
  hintClassName?: string
  // Rendered inside the input row, after the input (for example a Show button).
  end?: ReactNode
  // Rendered between the input and the hint (for example a strength meter).
  children?: ReactNode
}

export function FormField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  hintClassName,
  end,
  children,
  ...inputProps
}: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  const input = (
    <input
      {...inputProps}
      id={id}
      className="input"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy}
    />
  )

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {end ? (
        <div className="input-row">
          {input}
          {end}
        </div>
      ) : (
        input
      )}
      {children}
      {hint ? (
        <p id={hintId} className={hintClassName ? `hint ${hintClassName}` : 'hint'}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="err">
          {error}
        </p>
      ) : null}
    </div>
  )
}
