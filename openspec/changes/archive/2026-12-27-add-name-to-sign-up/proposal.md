# Proposal

## Why

ForkFull is a social network, so cooks should be known by their real name from the start. Sign-up
asks only for email, username and password, and the name on the welcome page is optional, so most
pages could end up with no name. This replaces the December 26, 2026 decision to ask for a name only
after the account exists.

## What Changes

- **BREAKING** Sign-up requires a first name and a last name, and `createAccount` carries both.
- The full name is shown on the cook's public page, and sign-up says so before the cook types it.
- **BREAKING** The welcome page no longer asks for a name; `saveProfile` carries cuisines only.
- The app greets a new cook by first name, and the avatar uses the first and last initials.
- The authentication docs record the change and what the future API must enforce.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `account-access`: sign-up asks for and validates a first and last name; the welcome page asks only
  for cuisines.

## Impact

- `frontend/apps/forkfull-ui`: sign-up and welcome pages, `accountService` types, the session user,
  the avatar initials and tests.
- `frontend/apps/knowledge-base`: authentication overview and decisions.
- No backend code exists yet. GitHub issues #2 and #12 describe a "display name" and need new wording.
