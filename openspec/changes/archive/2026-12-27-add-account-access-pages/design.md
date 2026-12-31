# Design

## Context

See proposal.md - Why. `forkfull-ui` is a React 19 + TypeScript + Vite app. The landing page lives
at `/` (`src/Home.tsx`), styled by `src/index.css` with CSS custom properties and a `.plate` card.
Linting is oxlint; the gate is `bun run check` (lint, typecheck, build). This change is UI-only and
must make no network calls.

## Goals / Non-Goals

**Goals:**
- URL-addressable sign-up, sign-in and account-trouble pages, with the same validation and states
  on each.
- One shared pattern for field errors, pending states and focus.
- An account-service boundary so a real API can replace the not-connected results without changing
  the pages.

**Non-Goals:**
- Backend, real email, persisted accounts, routing guards, or post-auth app pages.
- Profile fields beyond the sign-up fields (bio, photo). Those belong to Profiles.

## Decisions

### Routing: TanStack Router
The route tree is defined in `src/router.tsx`. Routes: `/` (landing), `/sign-in`, `/sign-in/trouble`,
`/sign-up`, `/sign-up/username`, `/sign-up/feed`. Sign-in pages share `AuthLayout`; the sign-up
steps share `SignUpLayout`. Any unknown path redirects to `/`. TanStack Router fits the TanStack Form
already used for the forms. Alternative considered: React Router - not used.

### Forms: TanStack Form, held above the routes
Each flow owns one form: sign-in in `SignInLayout`, sign-up in `SignUpLayout`. The form lives in
memory above its routes, so it survives moving between steps and is cleared by a page reload. Shared
rule builders, error visibility and first-invalid helpers live in `formRules.ts`. Opening a later
sign-up step without the earlier details redirects to step one. Alternative considered: React Hook
Form - not used.

### Account service boundary
`accountService` exposes `signIn`, `checkHandle`, `createAccount` and `requestRecovery`. Each returns
a discriminated result: success, a domain failure (`invalid-credentials`, `email-taken`,
`handle-taken`), or `not-connected` / `unavailable`. Until the API exists, every call reports
`not-connected`, and the screens say so. No demo account is shipped. Calls never throw: network and
server errors map to `unavailable`. When the API lands, only the service bodies change.

### Sign-up steps and recovery copy
Sign-up has three steps: account details, username (format rules plus an availability check), and
cuisines (skippable). Accounts are created only at the last step. If the email is already in use,
the visitor returns to step one; if the username is taken, to step two. The trouble page shows the
same generic confirmation whether or not an account matches, so the UI never reveals whether an
account exists. While the account service is not connected or unavailable, it shows that status
instead of a confirmation, so no success is faked. Sign-in uses one generic credential error for the same reason.

### Focus and error timing
Errors appear after the visitor first tries to continue, then update as they type. Focus moves to the
first invalid field. Each step's title takes focus when the step opens, so screen readers announce
the change.

### Theme
Light and dark palettes are separate sets of tokens, not inversions of each other. A toggle switches
between them and remembers the choice between visits.

## Risks / Trade-offs

- [Not-connected results diverge from the eventual API] -> The result types are the contract; keep
  real error shapes aligned to them when the backend lands.
- [Adding a router changes app bootstrap] -> `/` keeps rendering the existing landing page; verify via
  `bun run check` and a browser check.
- [Reloading mid-sign-up loses the entered details] -> Intentional for this UI-only stage. The spec
  states it, and the step copy should not promise otherwise.
