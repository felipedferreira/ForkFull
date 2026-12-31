# Proposal

## Why

Usernames already refuse spaces on the server, but the sign-up screen removes them silently, so a visitor never
learns the rule. Passwords accept spaces, and a space counts as the password's symbol, so a password such as
`        1` passes every rule. Spaces in either field make sign-in and support harder and hide mistakes.

## What Changes

- **BREAKING** A password SHALL NOT contain any whitespace, including a space. A space no longer counts as a
  symbol. Accounts already created are not checked again.
- The sign-up screen refuses a password with a space and says so, instead of accepting it.
- The sign-up screen SHALL NOT remove spaces from a username. A username with a space is refused with the
  existing format message.
- The API refuses a password with a space with an error for `password`, as it already does for a username.

### Out of scope

- Changing the username characters, which already exclude spaces on the server.
- Changing the other password rules: length, digit and symbol.
- Trimming or changing existing passwords or usernames in stored accounts.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `account-identity`: the password symbol rule no longer counts a space, a password with a space is refused, and
  the username characters scenarios cover spaces.
- `account-access`: the sign-up password rules and the username field no longer accept or remove spaces.

## Impact

- Backend: `ForkFull.Accounts` gets a password check for whitespace, registered with Identity. The sign-up
  password rules in `AccountsModule.cs` do not change.
- Frontend: `frontend/apps/forkfull-ui/src/auth/validation.ts` (password and username checks) and the sign-up
  page tests.
- Specs: `account-identity` and `account-access` main specs, through this change's deltas.
