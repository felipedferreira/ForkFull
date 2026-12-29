# Proposal

## Why

Registration, sign-in and account recovery (issues 2, 3 and 4) all need a place to keep accounts, and
the backend has none: no database, no password storage, no lockout.
[Issue 12](https://github.com/felipedferreira/ForkFull/issues/12) builds that base first, so the later
slices only add endpoints on top of it.

## What Changes

- The `Accounts` module gets ASP.NET Core Identity with a PostgreSQL store and its first migration.
- A local PostgreSQL 18 runs from Docker Compose on port 4640. The migration is applied at startup in
  Development only.
- **BREAKING** Passwords need at least 8 characters, a digit and a symbol, and must not be common. This
  replaces the earlier decision of "no character-type rules".
- The sign-up screen applies the same password rules and explains them, so it never accepts a password
  the server would refuse for its length or characters.
- An account locks after 3 failed attempts, for 5 minutes. Both numbers are configuration.
- An email belongs to one account, whatever its letter case. The database enforces it too.
- The knowledge base records these decisions, and that `Profiles`, not `Accounts`, stores first name,
  last name and cuisines.

### Out of scope

Endpoints, cookies, email sending, token providers, connecting any screen to the API, any code in
`Profiles`, and how migrations are applied in production. Username rules other than the allowed
characters belong to issue 2.

## Capabilities

### New Capabilities

- `account-identity`: how the backend stores accounts and protects them: the account store and its
  migration, unique emails, allowed username characters, password rules and lockout.

### Modified Capabilities

- `account-access`: sign-up requires a digit and a symbol in the password, and says so.

## Impact

- `backend/src/Modules/Accounts/ForkFull.Accounts`: the first real code, plus NuGet packages. No new
  project references.
- `backend/src/ForkFull.Web`: one registration call, lockout settings and a local connection string.
- `backend/tests`: the first unit and integration tests. Integration tests need Docker.
- `frontend/apps/forkfull-ui`: the password rule, the password field's text on sign-up, and tests.
- `frontend/apps/knowledge-base` and `AGENTS.md`: decisions, current state and new commands.
- New files at the repo root: `compose.yaml` and a .NET tool manifest.
- A third-party common-password list, embedded in the module. The owner approves the source before it
  is downloaded.
