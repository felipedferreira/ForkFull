# Tasks

What to build is in [specs/](specs/); how is in [design.md](design.md). Write each test before the code it covers.
Do not commit, push or open a pull request until asked.

## 1. Server

In `backend/src/Modules/Accounts/ForkFull.Accounts/` and `backend/tests/`.

- [x] 1.1 Add an `IPasswordValidator<AccountUser>` that refuses any whitespace with the message "Passwords must not contain spaces.", and register it with Identity. Verify: a unit test shows `correct horse battery 9` and `zqkvmw7! ` are refused with that message, and `zqkvmw7!` is accepted
- [x] 1.2 Add an integration test that registers a password with a space and checks for `400` with an error for `password`, and that no account is saved. Verify: the test passes, and the other registration tests still pass

## 2. Sign-up screen

In `frontend/apps/forkfull-ui/src/auth/`.

- [x] 2.1 Make `passwordProblem` refuse whitespace after the length check with "Use no spaces.", and stop `normalizeHandle` from removing spaces. Verify: `validation.test.ts` covers `zqkvmw 7!` returning "Use no spaces.", the length message winning over it, and `Ana Ribeiro` not being changed
- [x] 2.2 Update the sign-up page tests: a password with a space is refused and no account is requested, and a username with a space is refused with the format message and is not changed. Verify: `SignUpPage.test.tsx` passes, and its test named "the username without spaces" is rewritten to match

## 3. Specs

- [x] 3.1 Sync this change's deltas into the main specs with the OpenSpec CLI. Verify: `openspec validate --specs --strict` passes, and `openspec/specs/account-identity` and `account-access` show the new rules

## 4. Final check

- [x] 4.1 Run the backend tests and, from `frontend/`, `bun run check`. Verify: both pass

## Workflow follow-up

- Archive this change once it is reviewed.
