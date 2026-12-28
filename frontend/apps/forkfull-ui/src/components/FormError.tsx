import { ExclamationTriangleIcon } from '@radix-ui/react-icons'
import { Callout } from '@radix-ui/themes'

export const UNAVAILABLE_TEXT = "We can't reach ForkFull. What you typed is still here."

// Why an action failed. The live region stays mounted so new text is announced.
export function FormError({ text }: { text?: string }) {
  return (
    <div role="alert">
      {text ? (
        <Callout.Root color="red" mb="5">
          <Callout.Icon>
            <ExclamationTriangleIcon aria-hidden="true" />
          </Callout.Icon>
          <Callout.Text size="3" weight="medium">{text}</Callout.Text>
        </Callout.Root>
      ) : null}
    </div>
  )
}
