---
title: Authentication decisions
sidebar_label: Decisions
sidebar_position: 2
---

Add new decisions here as they are made. When one changes, mark the old one as replaced instead of
deleting it.

## Decided

Taken from the code, [pull request #10](https://github.com/felipedferreira/ForkFull/pull/10) and
the issues, as of December 20, 2026. A reason is given only where one was recorded or follows
directly from the behavior.

### Scope and structure

| Decision | Reason |
|---|---|
| Build and check the screens before the backend | Settle the journey before committing to endpoints and email |
| The `Accounts` module owns sign-up and login | Each module owns its data |
| All account calls go through `accountService` | One boundary between the screens and the backend |
| Actions without a backend say "not connected"; no demo account or fake data | No screen pretends an action worked |
| Social sign-in and MFA come later | [Issue #6](https://github.com/felipedferreira/ForkFull/issues/6) |
| A new account is not fully active until its email is confirmed (planned) | [Issue #8](https://github.com/felipedferreira/ForkFull/issues/8) |

### Sign-in and recovery

| Decision | Reason |
|---|---|
| Sign in with email **or** username, plus password, on one screen | |
| One message for wrong credentials | Does not reveal which part was wrong |
| Recovery shows the same confirmation for any email | Does not reveal whether an account exists |
| "Keep me signed in on this device" is offered and on by default | |
| One recovery flow by email: a single message brings the username and a password reset link | Covers a forgotten username and password together |

### Sign-up

| Decision | Reason |
|---|---|
| Three steps: account, username, cuisines | |
| The username is the cook's public address, `forkfull.com/<username>`, and also signs them in | |
| Cuisines are optional | |
| A failed username check does not block sign-up | Creating the account is what finally decides |
| Sign-up says when an email is already registered | The cook needs to know why the account was not created. See the open question on enumeration |
| Passwords need 8 characters and must not be common; no character-type rules | |

### Frontend

| Decision | Reason |
|---|---|
| Each step is its own URL | Back, forward and reload work |
| TanStack Router for routes, TanStack Form for forms | |
| Failed requests show a message and keep what was typed; buttons ignore a second click | |
| One form per flow, kept in memory only | Passwords and drafts are never written to browser storage |
| Errors appear after the first attempt to continue, then update while typing | |
| Accessibility target is WCAG 2.2 AA | Project design rule |

## Replaced

The first version of the OpenSpec change `add-account-access-pages` was written before the
prototype. These are the plans it held that no longer apply.

| Earlier plan | Now |
|---|---|
| Sign in with a user ID only | Email or username |
| Separate "forgot password" and "forgot user ID" pages | One "Trouble signing in?" page |
| React Router and no form library | TanStack Router and TanStack Form |
| An in-memory fake service with a demo account | A service that reports "not connected" |
| Sign-up collects user ID, email and password | Also first name, last name and cuisines |

## Open

- **Sessions:** cookies or tokens, how long they last, how they are refreshed and revoked, and what
  "Keep me signed in" changes ([issue #5](https://github.com/felipedferreira/ForkFull/issues/5)).
- **Password storage:** hashing, and whether to use ASP.NET Core Identity.
- **Abuse protection:** rate limits and lockout for sign-in, recovery and the username check.
- **Account enumeration:** recovery does not reveal whether an email is registered, but sign-up
  does. Accept that with rate limiting, or change sign-up to rely on email verification.
- **Reset link:** there is no screen yet for setting a new password.
- **Data ownership:** sign-up collects names and cuisines. Decide whether `Accounts` or `Profiles`
  stores them.
- **Unverified accounts:** what a cook can do before confirming their email.
