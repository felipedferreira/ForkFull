# Design

## Context

See [proposal.md](proposal.md) for why. This is slice 1 of 5 in account access. Today the backend is
projects and references only: no features, no database and no tests. The sign-up screen exists with
its own password check, and is not connected to the backend.

## Goals / Non-Goals

**Goals:** a user store with migrations, password rules that the server and the sign-up screen share,
lockout that can be changed without a code change, tests for each rule, and the decisions recorded.

**Non-Goals:** endpoints, cookies, email, token providers, connecting screens to the API, any code in
`Profiles`, and how migrations are applied in production.

## Approaches

- **Identity's core services with its Entity Framework store (chosen).** `AddIdentityCore` brings the
  user manager, validators and store without cookies or endpoints. Issue 3 adds sign-in on top.
- **The full `AddIdentity` setup or `MapIdentityApi`.** Brings cookies or ready-made endpoints, which
  are out of scope and would not match the screens.
- **A hand-written user store.** More security code to own, and the issue asks for Identity.

## Decisions

Decided by the project owner on December 27 and 28, 2026, except points marked as a detail and the
sign-up copy, which the owner can still change.

### Store and module

- **PostgreSQL 18,** on local port 4640.
- **`Profiles` stores first name, last name and cuisines.** `Accounts` holds only what signs a cook
  in: email, username and password. `Accounts` does not reference `Profiles` in this change.
- **One public entry point,** `AddAccountsModule(configuration)`. `ForkFull.Web` calls it and passes
  in its configuration, which holds the connection string and lockout settings. Every other type is
  `internal`.
- **No new project references.** `Accounts` gains the Identity Entity Framework and Npgsql packages.
  It also needs the ASP.NET Core shared framework (`FrameworkReference`), which is part of .NET and
  not a project (detail).
- **User:** a `Guid` key and no extra fields (detail).
- **Schema:** the tables and the migrations history live in an `accounts` schema.
- **Email is unique,** enforced by Identity and by a unique index on the normalized email. Identity's
  own check alone allows two registrations at the same moment.
- **Username characters:** `a-z`, `0-9`, `.`, `_`, `-`. Length, first and last character and reserved
  names are request validation and belong to issue 2.
- **Local database:** a Docker Compose file. Its password is a local-only development value.
- **Migrations** are applied at startup in Development only.

### Password rules

| Identity option | Value |
|---|---|
| `RequiredLength` | 8 |
| `RequireDigit` | `true` |
| `RequireNonAlphanumeric` | `true` |
| `RequireLowercase`, `RequireUppercase` | `false` |
| `RequiredUniqueChars` | 1 (Identity's default) |

- These replace the decision of "no character-type rules" recorded in the knowledge base.
- **Common passwords:** a custom `IPasswordValidator` rejects them, ignoring case, from a list embedded
  in the module. The list must include every entry the sign-up screen rejects.
- **The list starts short.** On December 28, 2026 the owner chose to embed only the eight passwords the
  screen refuses for now. Replacing the file with a published list later needs no code change.
- Most entries on such lists have no symbol, so the character rules already refuse them. The list still
  matters for entries such as `p@ssw0rd`, which meet every other rule. Tests must include one of
  these, or they would pass without the validator.

### The sign-up screen

The screen must not accept what the server refuses, so its check changes in the same pull request.
The copy and order come from the design lead.

| Case, in the order checked | Copy |
|---|---|
| Hint | `At least 8 characters, a number and a symbol.` |
| 1. Too short | `Use at least 8 characters.` |
| 2. Common | `That password is easy to guess. Try random words with a number and a symbol.` |
| 3. No digit | `Add a number.` |
| 3. No symbol | `Add a symbol, like ! or ?.` |
| 3. Neither | `Add a number and a symbol, like ! or ?.` |
| Success | `At least 8 characters, a number and a symbol` |

- **Common comes before missing characters.** Otherwise `password` would be told to add a number and a
  symbol, which invites `password1!`. The backend uses the same sentence for a common password.
- **Same definitions on both sides.** Identity counts only `a-z`, `A-Z` and `0-9` as letters and
  digits, so the screen uses `/[0-9]/` and `/[^A-Za-z0-9]/`. A space or an accented letter is a symbol.
  Both sides count length in UTF-16 units.
- **The screen's short list gains `p@ssw0rd`,** its only entry that meets every other rule.
- **No new component.** The password field keeps its single message, and uses the existing `announce`
  prop so that changes after the first attempt are read out. It is empty before the first attempt,
  then holds the current error, or the success text once the password is valid.

### Lockout

3 failed attempts lock the account for 5 minutes, for new users too (`AllowedForNewUsers`). Both
numbers are configuration:

```json
"Accounts": {
  "Lockout": { "MaxFailedAttempts": 3, "DurationMinutes": 5 }
}
```

- The values are in `appsettings.json`. An environment variable such as
  `Accounts__Lockout__MaxFailedAttempts` overrides them. A change takes effect on restart.
- A missing value falls back to 3 or 5 in code.
- Options are validated at startup, not on first use. A value below 1, or one that is not a number,
  stops the app with an error that names the setting.
- Nothing counts failures yet, because there is no sign-in. Issue 3 must turn that on, and adds rate
  limiting.

### Tests

- `ForkFull.Unit.Tests`: password rules and lockout configuration, without a database.
- `ForkFull.Integration.Tests`: a PostgreSQL container checks the migration, unique email and lockout.
- Both see the module's internal types through `InternalsVisibleTo`.
- `forkfull-ui`: the password rule in `validation.test.ts` and the field in `SignUpPage.test.tsx`.

## Documentation

- `authentication/decisions.md`: password storage, lockout, PostgreSQL, who stores names and cuisines,
  and the password rules, with the old rule marked as replaced.
- `authentication/overview.md`: status and the password rule.
- `architecture.md`: the current state, now that there is a database.
- `AGENTS.md`: how to start the local database and add a migration.

## Risks / Trade-offs

- [Required character types push people to predictable passwords such as `Password1!`] → a
  published common-password list catches the usual ones, but not every variation.
- [The starting common-password list has eight entries, so most common passwords that have a digit and a
  symbol, such as `Password1!`, are accepted] → task 2.2 stays open until a published list is approved.
- [A published list will be much longer than the screen's] → the server's answer wins.
  `CreateAccountResult` has no "password refused" reason yet, so issue 2 or 7 must add one to show it
  on the password field.
- [Register will write to `Accounts` and then `Profiles`, and the second write can fail] → issue 2
  decides how to handle it. `Profiles` will also need the username for the public page.
- [3 attempts is low, and anyone who knows a cook's email can lock them out for 5 minutes] → both numbers
  are configuration; issue 3 adds rate limiting.
- [Integration tests need Docker] → CI's Ubuntu runner has it; local runs need it started.

## Migration Plan

Nothing is deployed and no accounts exist, so there is no data to move. To undo the change, revert it
and remove the local database with `docker compose down -v`.

## Open Questions

- Which published common-password list to use. The proposed source is in [tasks.md](tasks.md), task 2.2.
  The owner approves it, and its licence is checked, before download. The choice does not change the
  specs or the tasks.
