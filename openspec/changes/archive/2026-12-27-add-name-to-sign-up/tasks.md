# Tasks

Paths are inside `frontend/apps/forkfull-ui/src` unless noted.

## 1. Sign-up and welcome

- [x] 1.1 Add the name rule to `auth/validation.ts`; verify with tests in `auth/validation.test.ts`
- [x] 1.2 Add First name and Last name to sign-up, with the hint and layout; verify with `SignUpPage.test.tsx`
- [x] 1.3 Remove the name field from the welcome page; verify with `WelcomePage.test.tsx`
- [x] 1.4 Carry both names in the session, greetings and avatar; verify with `bun run test` and `bun run build`

## 2. Documentation

- [x] 2.1 Update the authentication overview and decisions; verify the knowledge base builds

## 3. Integration

- [x] 3.1 Check sign-up at 320, 375 and 1280px in light and dark; verify no horizontal scroll and a sensible focus order
- [x] 3.2 Run `bun run check` from `frontend/`; verify it passes
