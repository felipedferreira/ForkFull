# Proposal

## Why

ForkFull has no way for a cook to create an account or get back into one. The frontend only
shows a "Coming soon" landing plate and the Accounts module has no API yet, so the access
journey needs to be designed and validated at the UI level first, before any backend work is
committed to endpoints or email delivery.

## What Changes

- Add client-side routing to `forkfull-ui` with TanStack Router, keeping the landing page at `/`.
- Add a three-step **Sign up** flow:
  - `/sign-up`: first name, last name, email, password and confirm password.
  - `/sign-up/username`: choose a username, with an availability check.
  - `/sign-up/feed`: pick cuisines, or skip.
  One form holds the details across the steps in memory. Reloading the page returns to step one.
- Add a **Sign in** page at `/sign-in` using email or username and password, with a "keep me
  signed in" option and links to trouble signing in and to sign up.
- Add a **Trouble signing in?** page at `/sign-in/trouble`. It takes the email the account was
  created with and shows the same generic confirmation once the account service accepts the request.
  While the service is not connected, it shows that recovery is not connected yet. The confirmation covers both the username and
  a password reset link.
- Add an `accountService` boundary. Every call reports "not connected" (or "unavailable") until the
  API exists, so no screen pretends an action succeeded. No demo account is shipped.
- Add light and dark themes, with a toggle that remembers the choice.
- **Out of scope:** backend endpoints, real email delivery, persisted accounts, session handling
  beyond the UI, profile fields beyond the sign-up fields (bio, photo), and separate forgot-password,
  forgot-user-ID and reset-password pages.

## Capabilities

### New Capabilities

- `account-access`: Sign-up, sign-in and account-trouble pages, including their routing, validation,
  focus handling and not-connected states.

### Modified Capabilities

None.

## Impact

- `frontend/apps/forkfull-ui`: new routing and form dependencies (TanStack Router and TanStack
  Form), the route tree, access pages, shared form rules and styles, the account service boundary,
  and the theme toggle.
- No backend, database or email adapter changes. Knowledge-base notes are not part of this change.
