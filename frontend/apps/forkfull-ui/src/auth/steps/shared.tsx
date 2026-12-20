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

// Shown when a step's action can't complete because the account service isn't connected.
export function NotConnectedNote({ text }: { text: string }) {
  return (
    <p className="note" role="status">
      {text}
    </p>
  )
}
