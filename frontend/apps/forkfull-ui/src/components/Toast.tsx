import { useEffect, useState } from 'react'

export interface ToastMessage {
  id: number
  text: string
}

const VISIBLE_MS = 4200
// Matches --duration-base, plus a little slack, so the text stays while it fades.
const FADE_MS = 300

// Always in the DOM so screen readers announce each new message.
export function Toast({ message }: { message: ToastMessage | null }) {
  const [hiddenId, setHiddenId] = useState<number | null>(null)
  const [clearedId, setClearedId] = useState<number | null>(null)

  useEffect(() => {
    if (!message) return
    const hide = window.setTimeout(() => setHiddenId(message.id), VISIBLE_MS)
    const clear = window.setTimeout(() => setClearedId(message.id), VISIBLE_MS + FADE_MS)
    return () => {
      window.clearTimeout(hide)
      window.clearTimeout(clear)
    }
  }, [message])

  const show = message !== null && hiddenId !== message.id
  const text = message !== null && clearedId !== message.id ? message.text : ''
  return (
    <div className={show ? 'toast show' : 'toast'} role="status" aria-live="polite">
      {text}
    </div>
  )
}
