---
title: Authentication overview
sidebar_label: Overview
sidebar_position: 2
---

How a cook creates an account, signs in and gets back in. See [Decisions](decisions.md) for what
has been settled and what is still open.

## Status

As of December 31, 2026, the API can register an account, but the screens are not connected to it. The confirm-email and reset-password screens are
designed but not built.

| Part | State |
|---|---|
| Sign-up, welcome, log-in and recovery screens | Built |
| Client-side validation | Built |
| Account store in PostgreSQL, password rules, lockout settings | Built |
| Profile store in PostgreSQL: first and last name | Built |
| Accounts API: register | Built |
| Accounts API: username check, cuisines, sign-in, recovery | Not started |
| Sessions and tokens | [Tokens decided](decisions.md#sign-in-and-recovery), not built |
| Email verification and recovery email | Not started |

Every account action reports "not connected", so no screen pretends that something worked.

## Screens

| URL | Screen |
|---|---|
| `/sign-up` | First name, last name, email, username and password |
| `/welcome` | Once the account exists: the cook's public address and optional cuisines |
| `/sign-in` | Email or username, password, "Keep me logged in" |
| `/sign-in/trouble` | Forgotten password or username: enter the sign-up email |

```mermaid
flowchart LR
    LogIn["/sign-in"] --> Trouble["/sign-in/trouble"]
    Trouble -->|back| LogIn
    LogIn --> SignUp["/sign-up"]
    SignUp -->|have an account| LogIn
    SignUp -->|account created| Welcome["/welcome"]
    Welcome -->|save or skip| Home["/"]
    LogIn -->|logged in| Home
    Home -->|log out| LogIn
```

`/welcome` needs a logged-in cook; anyone else goes to `/sign-in`. A logged-in cook who opens
`/sign-in` or `/sign-up` goes to `/`. Until there are real sessions, a reload logs the cook out.

## Rules the screens enforce

These run in the browser. The API enforces the same rules when an account is
registered.

| Field | Rule |
|---|---|
| First name, last name | Required. 1 to 50 characters after removing control and format characters (except tab, U+200C and U+200D), trimming surrounding spaces and NFC normalization, counted in Unicode code points. Any alphabet and punctuation; capitalization is kept as typed |
| Email | Looks like `name@domain.tld`; trimmed and lowercased at sign-up and recovery |
| Password | At least 8 characters, with a digit and a symbol. A symbol is anything other than `a-z`, `A-Z`, `0-9` and a space. No spaces at all |
| Username | 3 to 20 characters: lowercase letters, numbers, `.`, `_`, `-`; starts and ends with a letter or number. No spaces. Not on the reserved list |

The full name is public: it is shown on the cook's page, and sign-up says so above the name fields. Email is never shown. The app welcomes a cook by first name, and their avatar shows the first letter of each name.

The API and the database count name length the same way as the screens. C# `string.Length` does not: it counts UTF-16 units, which gives a larger number for some characters.

The reserved list holds app addresses and official-sounding names. It is in `auth/reservedHandles.ts` and, for the
API, in `ReservedUsernames.cs`; a test checks that they match. Add every new top-level address to both.

At log-in, anything containing `@` is checked as an email. Anything else is taken as a username.
The log-in value is trimmed but not lowercased, so the API should match both without regard to case.

## Where the code is

Everything is in `frontend/apps/forkfull-ui/src/`.

| File | What it holds |
|---|---|
| `router.tsx` | The routes |
| `auth/accountService.ts` | The boundary with the backend: log in, check username, create account, save profile, request recovery |
| `auth/signInForm.ts`, `auth/signUpForm.ts` | Form values and field rules |
| `auth/validation.ts` | Name, email, password and username rules |
| `auth/pages/`, `auth/components/` | The account pages and the frame they share |
| `components/` | Controls for any page that add to Radix: fields, the submit button, form errors, avatars and the theme switch |
| `forms/` | Helpers for any form: submit it, run one request at a time, and move focus to a field |
| `session.ts`, `App.tsx` | Who is logged in, held in memory |
| `index.css` | The colors and type of the whole app, light and dark |
| `theme/radix.css` | Makes Radix look like ForkFull |

On the backend, the `Accounts` module holds the account store, password rules and lockout settings. Its public
interface, `IAccountStore`, is in `ForkFull.Accounts.Contracts`. The `Profiles` module holds first and last names, behind
`IProfileStore`. Registering is a slice in
`backend/src/ForkFull.Web/Features/Accounts/Register/`. See the [architecture doc](../architecture.md).

## The register endpoint

`POST /api/accounts` takes `firstName`, `lastName`, `email`, `username` and `password`. It saves the account in `Accounts`,
then the names in `Profiles`.

| Result | Answer |
|---|---|
| Created | `201` with `id` and `username`. The cook is not signed in |
| Invalid | `400` with the messages for each field in `errors` |
| Email or username taken | `409` with the `code` `email-taken` or `username-taken`. If both are taken, `email-taken` |

The screens call the second code `handle-taken`. Try the endpoint at https://localhost:4611/scalar while the API runs.

## What the API must return

The screens handle these results from `accountService.ts`. Calls report network and server errors
as `unavailable` instead of throwing.

| Call | Success | Refusals |
|---|---|---|
| `signIn(identifier, password, keepSignedIn)` | The logged-in cook: username, first name and last name | `invalid-credentials` |
| `checkHandle(username)` | Whether it is available, with suggestions if not | |
| `createAccount(account)`: first name, last name, email, username, password | The account exists and the cook is logged in | `email-taken`, `handle-taken` with suggestions |
| `saveProfile(profile)` | The cuisines are saved | |
| `requestRecovery(email)` | The same whether or not an account uses the email | |

While a request runs, its button shows what is happening and ignores further clicks. A taken email
or username is shown on its field. If the username check itself fails, the cook can continue, because
creating the account is what finally decides.

## Known gaps

- **Account without a name:** registering saves the account and the names separately. If the second save fails, the answer
  is a `500`, the account stays without a profile, and its email and username are taken. A unit of work will fix this.
- **Username suggestions:** the screen shows them, but the API has to come up with them
  ([issue #2](https://github.com/felipedferreira/ForkFull/issues/2)).
- **Cuisines:** they are collected but not used yet. The design uses them to suggest cooks on home.
- **Terms and Privacy Policy:** sign-up says the cook agrees to them, but there are no links or
  documents.

## Related issues

| Issue | Covers |
|---|---|
| [#12](https://github.com/felipedferreira/ForkFull/issues/12) | Build step 1: Identity in the `Accounts` module |
| [#2](https://github.com/felipedferreira/ForkFull/issues/2) | Build step 2: register and username check |
| [#3](https://github.com/felipedferreira/ForkFull/issues/3) | Build step 3: sign-in and sign-out |
| [#4](https://github.com/felipedferreira/ForkFull/issues/4) | Build step 4: email verification and password recovery |
| [#7](https://github.com/felipedferreira/ForkFull/issues/7) | Build step 5: connect the screens to the API |
| [#5](https://github.com/felipedferreira/ForkFull/issues/5) | Token server |
| [#6](https://github.com/felipedferreira/ForkFull/issues/6) | Social login and MFA |
| [#9](https://github.com/felipedferreira/ForkFull/issues/9) | Login page UI shell (closed) |
| [#8](https://github.com/felipedferreira/ForkFull/issues/8) | Email verification (closed, now part of #4) |
