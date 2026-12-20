import type { ReactNode } from 'react'
import styles from '../Auth.module.css'

interface StepTitleProps {
  title: string
  eyebrow?: string
  subtitle?: ReactNode
}

// The h2 takes focus on steps without a text field (see AuthLayout).
export function StepTitle({ title, eyebrow, subtitle }: StepTitleProps) {
  return (
    <>
      {eyebrow ? <p className={styles.steps}>{eyebrow}</p> : null}
      <h2 tabIndex={-1} className={subtitle ? undefined : styles.titleOnly}>
        {title}
      </h2>
      {subtitle ? <p className={styles.sub}>{subtitle}</p> : null}
    </>
  )
}

export function BackLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={`link ${styles.back}`} onClick={onClick}>
      ← {label}
    </button>
  )
}

// The result of a step's action. The live region stays mounted so new text is announced.
export function FormNote({ text }: { text?: string }) {
  return <div role="status">{text ? <p className="note">{text}</p> : null}</div>
}

// Announces that a request is running. The button shows the same words.
export function PendingStatus({ text }: { text: string }) {
  return (
    <p className="sr-only" role="status">
      {text}
    </p>
  )
}

export const UNAVAILABLE_TEXT = "We couldn't reach ForkFull. Check your connection and try again."
