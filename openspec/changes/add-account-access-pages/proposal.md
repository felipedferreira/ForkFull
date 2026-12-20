# Proposal

## Why

ForkFull has no way for a cook to create an account or get back into one. The frontend only
shows a "Coming soon" landing plate and the Accounts module has no API yet, so the access
journey needs to be designed and validated at the UI level first, before any backend work is
committed to endpoints or email delivery.

## What Changes

- Add client-side routing to `forkfull-ui`, keeping the existing landing plate at `/`.
- Add a **Sign up** page at `/sign-up` collecting User ID, email, password and confirm password.
- Add a **Sign in** page at `/sign-in` using User ID and password only, with links to both
  recovery flows.
- Add a **Forgot password** page at `/recover/password` that takes a User ID and shows a generic
  "if an account matches, we've sent an email" confirmation.
- Add a **Forgot user ID** page at `/recover/user-id` that takes an email and shows the same
  generic confirmation.
- Add a **Set new password** page at `/reset-password` accepting new password and confirm
  password, standing in for the page an emailed reset link would open.
- Add an in-memory fake auth service so the forms simulate validation, loading, success and error
  states with no network calls. It is stateful for the browser session and seeded with one demo
  account, so registration, duplicate User ID, wrong credentials and recovery can be exercised.
- **Out of scope:** backend endpoints, real email delivery, persistence across reloads, session
  handling beyond the fake service, and profile fields (display name, bio, photo).

## Capabilities

### New Capabilities

- `account-access`: Sign-up, sign-in, password reset and user ID recovery pages, including their
  routing, validation and simulated UI states.

### Modified Capabilities

None.

## Impact

- `frontend/apps/forkfull-ui`: new routing dependency, route registration, access pages, shared
  form styles and a fake auth service.
- No backend, database, email adapter or knowledge-base changes.
