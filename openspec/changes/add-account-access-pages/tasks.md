# Tasks

## 1. Routing setup

- [x] 1.1 Add `react-router-dom` to `frontend/apps/forkfull-ui/package.json` and verify `bun install` succeeds and the lockfile updates
- [ ] 1.2 Wrap the app in `BrowserRouter` in `src/main.tsx` and verify the app still renders the landing plate at `/`
- [ ] 1.3 Register routes for `/`, `/sign-up`, `/sign-in`, `/recover/password`, `/recover/user-id`, `/reset-password`, and a catch-all not-found; verify each URL renders its page and an unknown path shows the not-found view with a link home

## 2. Access service (mock)

- [x] 2.1 Define the `AuthClient` interface and discriminated result types in `src/auth/authClient.ts`; verify `bun run typecheck` passes
- [x] 2.2 Implement the in-memory client with a module-level account store seeded with one demo account and simulated latency; verify signing in with the seeded credentials resolves success and a wrong password resolves a generic failure
- [x] 2.3 Confirm no network calls are made from the client (no `fetch`/XHR); verify by code review and that the browser Network tab shows no requests on submit

## 3. Shared form primitives

- [ ] 3.1 Add `AuthLayout`, `FormField`, and `SubmitButton` (with pending state) under `src/auth/components/`, reusing the `.plate` styling; verify they render and the submit control disables/shows pending while a promise is in flight
- [ ] 3.2 Add a `useAuthForm` helper covering required fields, email syntax, min password length, and password/confirm equality; verify invalid inputs block submit and show field-level messages
- [ ] 3.3 Add any new shared styles to `src/index.css` (or a scoped stylesheet) and verify `bun run lint` passes

## 4. Pages

- [ ] 4.1 Build the Sign up page (user ID, email, password, confirm) with success, invalid-field, mismatch, and user-ID-taken states and a link to `/sign-in`; verify each state is reachable in the browser
- [ ] 4.2 Build the Sign in page (user ID, password) with success and one generic credential error, plus "Forgot password?" and "Forgot user ID?" links; verify success and error states and that links navigate correctly
- [ ] 4.3 Build the Forgot password page (user ID) that always shows the generic confirmation and validates empty input; verify both states
- [ ] 4.4 Build the Forgot user ID page (email) that always shows the generic confirmation and validates empty/malformed email; verify both states
- [ ] 4.5 Build the Set new password page (new password + confirm) with success (link to `/sign-in`) and invalid/mismatch states; verify both states

## 5. Integration verification

- [ ] 5.1 Walk the full journey (register -> sign in with the new account -> recover) in the browser and confirm session-scoped state resets on full reload
- [ ] 5.2 Run `bun run check` from `frontend/` and verify lint, typecheck, and build all pass
