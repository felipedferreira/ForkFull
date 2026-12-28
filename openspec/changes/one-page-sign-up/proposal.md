# Proposal

## Why

The built sign-up asks for six details over three steps before a cook has an account. On December 26,
2026 the owner chose a one-page sign-up instead, and approved a new look for the whole app: white, deep teal
and food photos.

## What Changes

- **BREAKING** `/sign-up` becomes one page with email, username and password. First name, last name and
  password confirmation go away, and so do `/sign-up/username` and `/sign-up/feed`.
- Add `/welcome`, shown once the account exists: the cook's public address, plus an optional name and
  optional cuisines that can be skipped.
- Refuse usernames that clash with app addresses, and offer suggestions when a name is taken, if the
  account service returns any.
- Reword the access pages from "Sign in" to "Log in". The URLs stay the same.
- Logging out opens the log-in page instead of staying on the landing page.
- Apply the approved look to every page in light and dark: flat teal button and links, deep teal dark mode,
  Besley and Libre Franklin, and a food photo on every account page. It replaces a first version with a
  saffron header, Nunito and a cooking pot character, which looked childish.
- Rebuild the landing page to show an example cook's page and a recipe. "Save from anywhere" is gone,
  because importing recipes is not planned.
- **Out of scope:** the backend; the confirm-email, change-email and reset-password pages; the signed-in
  home; and the "too many attempts" and "session ended" messages.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `account-access`: sign-up is one page, a welcome page follows it, reserved usernames are refused, and
  the wording changes. This capability is introduced by `add-account-access-pages`, which must be
  archived before this change.

## Impact

- `frontend/apps/forkfull-ui`: routes, account pages and styles, design tokens, session, and
  `accountService` (`createAccount` takes fewer details; `saveProfile` is new).
- `index.html` loads two Google fonts, Besley and Libre Franklin, instead of two others. The favicon is teal.
- Knowledge base: authentication overview and decisions.
