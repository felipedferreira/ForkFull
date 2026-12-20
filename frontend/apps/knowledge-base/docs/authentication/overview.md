---
title: Authentication overview
sidebar_label: Overview
sidebar_position: 1
---

How a cook creates an account, signs in and gets back in. See [Decisions](decisions.md) for what
has been settled and what is still open.

## Status

As of December 20, 2026, only the screens exist, in
[pull request #10](https://github.com/felipedferreira/ForkFull/pull/10) (not yet merged).

| Part | State |
|---|---|
| Sign-in, sign-up and recovery screens | Built |
| Client-side validation | Built |
| Accounts API, database, password storage | Not started |
| Sessions and tokens | Not designed |
| Email verification and recovery email | Not started |

Every account action reports "not connected", so no screen pretends that something worked.

## Screens

| URL | Screen |
|---|---|
| `/sign-in` | Email or username, password, "Keep me signed in on this device" |
| `/sign-in/trouble` | Recovery: enter the sign-up email |
| `/sign-up` | Step 1: first name, last name, email, password and confirmation |
| `/sign-up/username` | Step 2: claim a username |
| `/sign-up/feed` | Step 3: pick cuisines, or skip |

```mermaid
flowchart LR
    SignIn["/sign-in"] --> Trouble["/sign-in/trouble"]
    SignIn --> Create["/sign-up"]
    Create --> Username["/sign-up/username"]
    Username --> Feed["/sign-up/feed"]
    Feed -->|account created| Home["/"]
    SignIn -->|signed in| Home
```

The account is created at the end of step 3, in one request. Opening a later step without the
earlier ones, for example after a reload, goes back to an earlier step.

## Rules the screens enforce

These run in the browser only. The API must enforce its own.

| Field | Rule |
|---|---|
| First and last name | Required |
| Email | Looks like `name@domain.tld`; trimmed and lowercased at sign-up and recovery |
| Password | At least 8 characters and not on a short list of common passwords. No required character types |
| Confirm password | Matches the password |
| Username | 3 to 20 characters: lowercase letters, numbers, `.`, `_`, `-`; starts and ends with a letter or number |

The password strength meter is advice only. It never blocks a password that meets the rule.

At sign-in, anything containing `@` is checked as an email. Anything else is taken as a username.
The sign-in value is trimmed but not lowercased, so the API should match both without regard to case.

## Where the code is

Everything is in `frontend/apps/forkfull-ui/src/`.

| File | What it holds |
|---|---|
| `router.tsx` | The routes |
| `auth/accountService.ts` | The boundary with the backend: sign in, check username, create account, request recovery |
| `auth/signInForm.ts`, `auth/signUpForm.ts` | Form values and field rules |
| `auth/validation.ts` | Email, password and username rules |
| `session.ts`, `App.tsx` | Who is signed in, held in memory |

On the backend, the `Accounts` module owns sign-up and login. It has no code yet. See the
[architecture doc](../architecture.md).

## What the API must return

The screens handle these results from `accountService.ts`. Calls report network and server errors
as `unavailable` instead of throwing.

| Call | Success | Refusals |
|---|---|---|
| `signIn(identifier, password, keepSignedIn)` | The signed-in cook | `invalid-credentials` |
| `checkHandle(username)` | Whether it is available | |
| `createAccount(account)` | | `email-taken`, `handle-taken` |
| `requestRecovery(email)` | The same whether or not an account uses the email | |

While a request runs, its button shows what is happening and ignores further clicks. A taken email
or username sends the cook back to the step that holds it. If the username check itself fails, the
cook can continue, because creating the account is what finally decides.

## Known gaps

- **Username suggestions:** [issue #9](https://github.com/felipedferreira/ForkFull/issues/9) lists
  suggestions when a name is taken. There are none.
- **Terms and Privacy Policy:** sign-in says the cook agrees to them, but there are no links or
  documents.

## Related issues

| Issue | Covers |
|---|---|
| [#2](https://github.com/felipedferreira/ForkFull/issues/2) | Register |
| [#3](https://github.com/felipedferreira/ForkFull/issues/3) | Login and logout |
| [#4](https://github.com/felipedferreira/ForkFull/issues/4) | Password recovery |
| [#5](https://github.com/felipedferreira/ForkFull/issues/5) | Sessions and tokens |
| [#6](https://github.com/felipedferreira/ForkFull/issues/6) | Social login and MFA |
| [#7](https://github.com/felipedferreira/ForkFull/issues/7) | Registration form and validation |
| [#8](https://github.com/felipedferreira/ForkFull/issues/8) | Email verification |
| [#9](https://github.com/felipedferreira/ForkFull/issues/9) | Login page UI shell |
