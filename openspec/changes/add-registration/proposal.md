# Proposal

## Why

The `Accounts` module can store accounts, but nothing can reach it: the backend has no endpoints. This
change lets a user register over HTTP, and adds a page to explore and try the API. It is the register part
of [issue 2](https://github.com/felipedferreira/ForkFull/issues/2) and follows
[pull request 14](https://github.com/felipedferreira/ForkFull/pull/14).

## What Changes

- A new endpoint, `POST /api/accounts`, creates an account from an email, a username and a password.
- The server enforces the email and username rules that only the sign-up screen checked until now,
  including reserved usernames.
- A refused registration says why: every invalid field at once, or whether the email or username is taken.
- All API errors have one format.
- In Development, the API describes itself and has an interactive page (Scalar) at `/scalar`. The setting
  `Documentation:Enabled` turns both on or off in any environment.
- The backend gets its pattern for features: a vertical slice in `ForkFull.Web` with a thin endpoint, and a
  handler that holds the logic and calls the adapters it needs. Mediator connects the two.

### Out of scope

- The username availability check and suggestions, which stay open in issue 2.
- First name, last name and cuisines. `Profiles` stores them and is not built yet.
- Signing in, including on registration (issue 3), and confirming the email (issue 4).
- Connecting the sign-up screen to the API (issue 7).
- Rate limiting. It is needed before the app is public.

## Capabilities

### New Capabilities

- `account-registration`: how a user creates an account through the API: the input rules, the refusals and
  what is kept private.
- `api-documentation`: how a developer discovers and tries the API, and where that is available.

### Modified Capabilities

None. The sign-up screen in `account-access` does not change.

## Impact

- `backend/src/ForkFull.Web`: the first feature slice, Mediator, OpenAPI, Scalar and error handling.
- `backend/src/Modules/Accounts/ForkFull.Accounts.Contracts`: a new project with a public interface for creating accounts.
- `backend/src/Modules/Accounts/ForkFull.Accounts`: the implementation of that interface. No migration.
- `backend/tests`: `ForkFull.Unit.Tests` references `ForkFull.Web`; integration tests call the API over HTTP.
- New packages: `Mediator.Abstractions`, `Mediator.SourceGenerator`, `Microsoft.AspNetCore.OpenApi`,
  `Scalar.AspNetCore` and, for tests, `Microsoft.AspNetCore.Mvc.Testing`.
- `AGENTS.md`, `README.md` and the knowledge base: the new pattern, the Scalar address and current state.
- `frontend/apps/forkfull-ui`: one comment, in `reservedHandles.ts`.
