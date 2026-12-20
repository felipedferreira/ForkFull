# Tasks

Status reflects the code on `feat/login-ui-shell` plus the uncommitted working tree. Items are checked
only where the code shows the work; verification items stay open until they are run.

## 1. Routing setup

- [x] 1.1 Add TanStack Router and TanStack Form to `frontend/apps/forkfull-ui`
- [x] 1.2 Create the route tree in `src/router.tsx`, with `/` rendering the existing landing page
- [x] 1.3 Register `/sign-in`, `/sign-in/trouble`, `/sign-up`, `/sign-up/username`, `/sign-up/feed`; unknown paths redirect to `/`

## 2. Account service

- [x] 2.1 Define `accountService` with `signIn`, `checkHandle`, `createAccount` and `requestRecovery`, each returning a discriminated result
- [x] 2.2 Make every call report `not-connected` (or `unavailable`) with no demo account
- [ ] 2.3 Remove the test hooks (`window.__calls`, `window.__r`, `window.__delay`) from `src/auth/accountService.ts`
- [ ] 2.4 Confirm no network calls (no `fetch` or XHR) in the access code, by code review and a browser Network check

## 3. Shared form pieces

- [x] 3.1 Add shared field, password, layout and status components (`FormField`, `PasswordField`, `StepTitle`, `FormNote`, `PendingStatus`, `BackLink`)
- [x] 3.2 Add shared validation rules in `formRules.ts` and `validation.ts`: required fields, email, password length and common passwords, username format, password confirmation
- [ ] 3.3 Run `bun run lint` and confirm the new styles pass

## 4. Pages

- [x] 4.1 Build the three sign-up steps (account, username, cuisines), with the email-taken and username-taken returns
- [x] 4.2 Build the sign-in page with keep-me-signed-in, one generic credential error, and links to trouble and sign-up
- [x] 4.3 Build the trouble signing in page with the generic confirmation and email validation

## 5. Verification

- [ ] 5.1 Walk through sign-up, sign-in and trouble in the browser; confirm a reload returns sign-up to step one
- [ ] 5.2 Check each step's errors and focus order, and the light and dark themes, at 320, 375, 768 and 1280px with no horizontal scroll
- [ ] 5.3 Run `bun run check` from `frontend/` and confirm lint, typecheck and build pass
- [ ] 5.4 Commit the uncommitted auth changes to `feat/login-ui-shell` once 2.3 is done
