# Design

## Context

See proposal.md - Why. `forkfull-ui` is a React 19 + TypeScript + Vite app with a single
`src/App.tsx` landing plate, styled by `src/index.css` with CSS variables (enamel/cobalt/ink/
butter) and a `.plate` card. There is no router, no form library, and no backend. Linting is
oxlint; the gate is `bun run check` (lint, typecheck, build). This change is UI-only and must make
no network calls.

## Goals / Non-Goals

**Goals:**
- Reachable, URL-addressable pages for sign-up, sign-in, and the three recovery flows.
- A single shared pattern for form layout, validation, loading and error/success states.
- A swappable access-service boundary so a real backend can replace the mock later with no page
  changes.

**Non-Goals:**
- Backend, real email, persistence across reloads, routing guards, or post-auth app pages.
- Profile fields (display name, bio, photo) — those belong to Profiles.

## Decisions

### Routing: React Router (`react-router-dom`)
Add `react-router-dom` and wrap the app in a `BrowserRouter`. Routes: `/` (landing),
`/sign-up`, `/sign-in`, `/recover/password`, `/recover/user-id`, `/reset-password`, and a catch-all
`*` not-found. Alternative considered: hand-rolled `history`/`location` switching — rejected as
avoidable boilerplate for a standard need. Keep `strictPort` dev config unchanged.

### Access service behind an interface
Define an `AuthClient` interface (`signUp`, `signIn`, `requestPasswordReset`, `requestUserId`,
`resetPassword`) returning promises with discriminated result types. Provide an in-memory
implementation holding a module-level `Map` of accounts seeded with one demo account, simulating
latency via `setTimeout`. Pages depend only on the interface, so a `fetch`-based client can drop in
later. Alternative considered: calling mock logic inline in each page — rejected because it couples
pages to the fake and scatters the seed/state.

### State scope: session only
Account state lives in a module-level store that resets on full page reload. No `localStorage`, so
nothing persists and there is no stale data to manage. This matches the "simulated, not real" scope
and keeps demos reproducible.

### Shared form primitives
A small set of presentational pieces — `AuthLayout` (reuses the `.plate` card), `FormField`
(label + input + error text), and a `SubmitButton` with pending state — plus a tiny `useAuthForm`
helper for field state, client-side validation and submit wiring. Validation rules: required
fields, email syntax, minimum password length, and password/confirm equality. Alternative
considered: a form library (React Hook Form) — rejected as disproportionate for five small forms
and an unnecessary dependency.

### Privacy-preserving recovery copy
Both recovery pages always render the same generic confirmation regardless of whether the mock
finds a match, so the UI never reveals account existence. Sign-in likewise uses one generic
credential error.

## Risks / Trade-offs

- [Mock behavior diverges from the eventual backend] → The `AuthClient` interface and result types
  are the contract; keep real error shapes aligned to it when the backend lands.
- [Adding a router changes app bootstrap] → Keep `/` rendering the existing plate unchanged so the
  landing experience is unaffected; verify via `bun run check`.
- [Session-only state surprises testers expecting persistence] → Spec and on-screen context make
  the reset-on-reload behavior explicit.
