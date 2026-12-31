# Design

## Context

Identity's password rules are set in `AccountsModule.cs`, and the sign-up screen repeats them in
`frontend/apps/forkfull-ui/src/auth/validation.ts`. Identity's `RequireNonAlphanumeric` counts a space as a
symbol, so it cannot express "a space is not a symbol" on its own. See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:**
- Refuse whitespace in passwords on the server and on the sign-up screen, with the same rules on both.
- Stop the sign-up screen from removing spaces in usernames, so the server's format rule is what the visitor sees.

**Non-Goals:**
- Changing Identity's length, digit or symbol settings.
- Re-checking stored passwords.

## Decisions

**A separate password validator for whitespace.** Identity runs every registered `IPasswordValidator`, and
`IdentityAccountStore` already reads all of them. Adding a whitespace validator keeps the built-in rules
unchanged. Alternative: set `RequireNonAlphanumeric` to false and check symbols ourselves. That moves more code
and risks changing the other rules.

**The space check comes from the spec, not from the symbol rule.** A password with a space is refused either way,
so the server reports the space as one more error next to a missing digit or symbol. Identity does not notice a
missing symbol when there is a space, so the whitespace validator reports that too. The sign-up screen shows
one problem at a time, so it checks spaces right after length.

**Whitespace, not only the space character.** Both sides refuse any whitespace, so a tab cannot slip through.
The server uses `char.IsWhiteSpace`, the sign-up screen uses `\s`.

**Usernames: the screen stops removing spaces.** The server already refuses them. Removing them on the screen hid
the rule and made the visitor's input differ from what they typed.

## Risks / Trade-offs

- [Copy differs between server and screen] → The screen shows its own short message ("Use no spaces."), as it
  does for other rules. The server's message is in English. Both are described in the specs.
- [Stored passwords with spaces still work] → Accepted. Existing accounts are not checked, as the proposal says.
  Sign-in does not apply the rules, so those cooks can still sign in.

## Migration Plan

None. No schema changes. Deploying the change only affects new registrations and password changes.
