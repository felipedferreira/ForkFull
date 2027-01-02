---
title: Authentication decisions
sidebar_label: Decisions
sidebar_position: 3
---

Add new decisions here as they are made. When one changes, mark the old one as replaced instead of
deleting it.

## Decided

Taken from the code, [pull request #10](https://github.com/felipedferreira/ForkFull/pull/10) and
the issues, last checked December 31, 2026. A reason is given only where one was recorded or follows
directly from the behavior.

### Scope and structure

| Decision | Reason |
|---|---|
| Build and check the screens before the backend | Settle the journey before committing to endpoints and email |
| The `Accounts` module owns sign-up and login | Each module owns its data |
| All account calls go through `accountService` | One boundary between the screens and the backend |
| Actions without a backend say "not connected"; no demo account or fake data | No screen pretends an action worked |
| Social sign-in and MFA come later | [Issue #6](https://github.com/felipedferreira/ForkFull/issues/6) |
| A new account is not fully active until its email is confirmed (planned) | [Issue #4](https://github.com/felipedferreira/ForkFull/issues/4) |

### Sign-in and recovery

| Decision | Reason |
|---|---|
| Sign in with email **or** username, plus password, on one screen | |
| One message for wrong credentials | Does not reveal which part was wrong |
| Recovery shows the same confirmation for any email | Does not reveal whether an account exists |
| "Keep me logged in" is offered and on by default | |
| The screens say "Log in" and "Log out", while the URLs stay `/sign-in` | |
| One recovery flow by email: a single message brings the username and a password reset link | Covers a forgotten username and password together |
| Once the token server exists ([issue #5](https://github.com/felipedferreira/ForkFull/issues/5)), ForkFull's own app and outside apps all sign in with tokens. Decided December 30, 2026 | |
| On the website, a cookie holds the refresh token. The access token stays in memory, never in local or session storage. Decided December 30, 2026 | |

### Sign-up

| Decision | Reason |
|---|---|
| One page: first name, last name, email, username and password | Few fields before a cook has an account. One page since December 26, 2026; names added December 27, 2026 |
| First and last name are required, 1 to 50 characters, in any alphabet. Decided December 27, 2026 | ForkFull is a social network, so cooks are known by name. This shuts out people who use only one name; accepted for now |
| The full name is shown on the cook's public page, and sign-up says so | The cook should know before typing it |
| No separate display name | It would be a third name to store and explain |
| Cuisines come after the account exists, and can be skipped | Not needed to start |
| No confirm-password field; the password can be shown instead | One field less, and typos can still be caught |
| The username is the cook's public address, `forkfull.com/<username>`, and also signs them in | |
| App addresses and official-sounding names cannot be usernames | A public page must never clash with an app page |
| A failed username check does not block sign-up | Creating the account is what finally decides |
| Sign-up says when an email is already registered | The cook needs to know why the account was not created. See the open question on enumeration |
| Passwords need at least 8 characters and a digit and a symbol. No uppercase or lowercase letter is required. Decided December 28, 2026 | The screen and the backend apply the same rules |
| Passwords cannot contain spaces or other whitespace, and a space is not a symbol. Decided December 31, 2026 | Spaces make signing in and support harder, and hide mistakes |
| A space in a username is refused, not removed. Decided December 31, 2026 | The cook learns the rule |

### Accounts backend

Decided December 27, 2026, except where noted.

| Decision | Reason |
|---|---|
| ASP.NET Core Identity stores and hashes passwords, without its ready-made endpoints | Less security code of our own, and its endpoints would not match the screens |
| PostgreSQL 18 is the database. The `Accounts` tables live in a schema named `accounts` | Each module owns its data |
| `Profiles` stores first name, last name and, later, cuisines, in a schema named `profiles`. `Accounts` stores only email, username and password. Confirmed December 31, 2026 | `Accounts` holds only what signs a cook in |
| A profile has its own ID, and a unique foreign key to its account: one to one. Decided January 1, 2027 | The database refuses a second profile, or a profile with no account |
| Deleting an account deletes its profile. Decided January 1, 2027 | No profile is left without its account |
| An email belongs to one account, whatever its letter case, and the database enforces it too | Two registrations at the same moment would both pass a check in code |
| 3 failed attempts lock an account for 5 minutes. Both numbers are configuration | They can change without a code change |
| The API does not apply migrations at startup. Locally, the AppHost and Docker Compose apply them first. Elsewhere, use `dotnet ef database update` | How production applies them is not decided |
| One set of migrations, in `ForkFull.Database`, creates every module's tables. Decided December 31, 2026 | There is one place to look and one step to run. Each module still reaches only its own tables |

### Registration API

Decided December 30, 2026, except where noted.

| Decision | Reason |
|---|---|
| Features are vertical slices in `ForkFull.Web`. The handler holds the logic and reaches `Accounts` through a public interface | See [Features](../architecture.md#features) |
| That interface, `IAccountStore`, is in its own project, `ForkFull.Accounts.Contracts`. Decided December 31, 2026 | The same structure as `Profiles`, `Recipes` and `Follows` |
| Mediator (`martinothamar/Mediator`) connects endpoints and handlers | Free, and it generates its code instead of using reflection |
| Registering takes first name, last name, email, username and password. Names added December 31, 2026 | The same fields as the sign-up screen |
| Registering saves the account, then its profile, as two separate saves for now. Decided January 1, 2027 | The unit of work pattern will cover both later. Until then, an account can be left without a name when the second save fails |
| Registering does not sign the cook in | Sessions come with [issue #3](https://github.com/felipedferreira/ForkFull/issues/3) |
| Every invalid field is reported at once | The cook can fix them in one go |
| A username with capitals is refused, not changed | The cook sees the exact address they will get |
| The API's pages (Scalar and OpenAPI) are served in Development only, unless `Documentation:Enabled` turns them on or off. The setting was added December 31, 2026 | Production should not describe itself to strangers by default |

### Look

| Decision | Reason |
|---|---|
| Enamel kitchenware for the whole app: white, deep teal and food photos. Approved December 26, 2026 | Warmth comes from food and people, not from characters |
| Light: white pages, teal main button and links | The food photos stand out |
| Dark: deep teal pages, pale teal main button and links | Its own palette, still recognizably the same product |
| Saffron only as a small accent, such as the line under a chosen category | Large yellow areas made the app look childish |
| Besley for headlines, Libre Franklin for everything else | Sturdy and grown-up, like old food packaging |
| Flat buttons, thin borders, small corners, straight photos | Calm, and the food gets the attention |
| Every account page has a food photo beside the form, or above it on phones | One look from the landing page to the last step |
| Red is used only for errors, with an icon and words | The main button can't be mistaken for one |

The landing and log-in screens are on the [design canvas](https://claude.ai/artifact/9yQQVML751YZQo1hbdhbGc),
which is private to its owner. The exact colors are in `src/index.css`.

### Frontend

| Decision | Reason |
|---|---|
| Each screen is its own URL | Back, forward and reload work |
| TanStack Router for routes, TanStack Form for forms | Both come from the same family, so they fit together |
| Radix Themes for controls, in ForkFull's own colors and fonts | Less of our own code to keep accessible |
| Radix Primitives for the toast and the cuisine choices | Radix Themes has neither |
| Radix's own form and password field are not used | The form brings its own validation, which TanStack Form already does. The password field is still marked unstable |
| Failed requests show a message and keep what was typed; buttons ignore a second click | |
| One form per flow, kept in memory only | Passwords and drafts are never written to browser storage |
| Errors appear after the first attempt to continue, then update while typing. A username that can't be used is flagged while typing | |
| Accessibility target is WCAG 2.2 AA | Project design rule |

## Replaced

### A profile keyed by its account's ID

Replaced on January 1, 2027.

| Earlier decision | Now |
|---|---|
| A profile's key is its account's ID, with no foreign key between the two tables | A profile has its own ID, and a unique foreign key to its account |

### One transaction for registering

Replaced on January 1, 2027, until the unit of work pattern is added.

| Earlier decision | Now |
|---|---|
| Registering saves the account and its profile in one transaction | Two separate saves, the account first |

### Tokens only for other apps

Replaced on December 30, 2026.

| Earlier decision | Now |
|---|---|
| Cookie sign-in, with a token server only if a mobile app or third-party client needs one | Every app uses tokens once the token server exists, including the website |

### Spaces in passwords and usernames

Replaced on December 31, 2026.

| Earlier decision | Now |
|---|---|
| A password could contain spaces, and a space counted as its symbol | Spaces are refused, and a space is not a symbol |
| The sign-up screen removed spaces from a username | It refuses them |

### No character-type rules for passwords

Replaced on December 28, 2026.

| Earlier decision | Now |
|---|---|
| Passwords need 8 characters and must not be common; no character-type rules | They also need a digit and a symbol |

### Common-password check

Replaced on December 28, 2026. No reason was recorded.

| Earlier decision | Now |
|---|---|
| Passwords must not be common, from a list of eight entries, on the sign-up screen and in the backend | Removed. Passwords are checked for length, a digit, a symbol and spaces only |

### Earlier looks

| Earlier look | Why it was replaced |
|---|---|
| Tomato red in light mode, green in dark mode, with Bricolage Grotesque and Figtree | The red button looked like an error, and the two modes looked like different products |
| Saffron with brown links and a brown dark mode, on the account screens only | The brown was disliked, and it didn't match the landing page |
| Saffron header and raised button, a cooking pot character with moods, and Nunito, on every page | It looked childish |

### Hand-made controls

Replaced on December 27, 2026. The buttons, links, chips, toast and message icons were our own
components. They are now Radix's.

### Name after the account exists

Replaced on December 27, 2026.

| Earlier decision | Now |
|---|---|
| Sign-up asks for email, username and password only | It also asks for first and last name |
| An optional display name is asked on the welcome page | The welcome page asks only for cuisines |

### Three-step sign-up

Replaced on December 26, 2026.

| Earlier decision | Now |
|---|---|
| Three steps: account, username, cuisines | One page, then an optional profile |
| Sign-up asks for first name, last name and a password confirmation | The names were dropped, then added again on December 27, 2026 (see above). There is still no confirmation |
| Cuisines are picked before the account is created | After it is created |

### First OpenSpec plan

The first version of the OpenSpec change `add-account-access-pages` was written before the
prototype. These are the plans it held that no longer apply.

| Earlier plan | Now |
|---|---|
| Sign in with a user ID only | Email or username |
| Separate "forgot password" and "forgot user ID" pages | One "Trouble signing in?" page |
| React Router and no form library | TanStack Router and TanStack Form |
| An in-memory fake service with a demo account | A service that reports "not connected" |
| Sign-up collects user ID, email and password | Also first name, last name and cuisines (itself replaced, see above) |

## Open

- **Sessions:** how long tokens last, how they are refreshed and revoked, the cookie's flags and what "Keep me
  logged in" changes ([issue #5](https://github.com/felipedferreira/ForkFull/issues/5)).
- **Sign-in before the token server:** whether sign-in ([issue #3](https://github.com/felipedferreira/ForkFull/issues/3))
  starts with cookie sessions or waits for tokens.
- **Abuse protection:** rate limits for sign-in, recovery and the username check.
- **Account enumeration:** recovery does not reveal whether an email is registered, but sign-up
  does. Accept that with rate limiting, or change sign-up to rely on email verification.
- **Reset link:** the screen for setting a new password is designed but not built. How long a link
  lasts is not decided.
- **Public page addresses:** `/<username>` or `/@<username>`. With `@`, a username could never match an
  app address, and the reserved list would only need the official-sounding names.
- **Unverified accounts:** what a cook can do before confirming their email.
