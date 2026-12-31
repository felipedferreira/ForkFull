# Design

## Context

See [proposal.md](proposal.md) for why, and [specs/](specs/) for the behavior. Today `Program.cs` registers the
`Accounts` module and maps nothing. The module has Identity, the password rules and unique indexes on email
and username. Its only public type is `AccountsModule`. Email format and most username rules exist only in the
sign-up screen (`validation.ts`, `reservedHandles.ts`).

```
ForkFull.Web, one slice                                      ForkFull.Accounts
POST /api/accounts -> RegisterEndpoint -> IMediator -> RegisterHandler -> IAccountStore -> Identity -> PostgreSQL
```

## Goals / Non-Goals

**Goals:** a slice that later features can copy; logic that can be tested without a database or web server;
Identity and database code that stay private to `Accounts`.

**Non-Goals:** shared Mediator pipeline steps, a general result or validation library, and moving existing code.
One feature is too few to know what is worth sharing.

## Decisions

Decided by the project owner on December 30, 2026, except points marked as a detail.

### The slice lives in Web, and the handler holds the logic

`backend/src/ForkFull.Web/Features/Accounts/Register/` holds everything, all `internal`. `Http/` has
the web side and `Application/` the logic:

| Type | Job |
|---|---|
| `Http/RegisterEndpoint` | HTTP results and OpenAPI details. No logic |
| `Http/RegisterRequest`, `Http/RegisterResponse` | The JSON shapes |
| `Http/RegisterMapper` | Turns the request into a `RegisterCommand` |
| `Application/RegisterCommand` | `ICommand<RegisterResult>` with email, username and password |
| `Application/RegisterResult` | Created, invalid (errors by field), email taken or username taken |
| `Application/RegisterHandler` | Normalizes the email, collects errors, creates the account, logs its id |
| `Application/RegisterRules`, `Application/ReservedUsernames` | Email and username rules, the same as the sign-up screen's |

- Alternative: the slice inside `Accounts`. The owner chose Web. It also avoids a limit of Mediator, whose
  generated code sits in Web and cannot use another project's `internal` handlers.
- **Consequence:** feature logic lives in Web, and modules offer data and rules behind interfaces.
  `architecture.md` says this from now on.

### Accounts is reached through `IAccountStore` (detail)

A public interface in `ForkFull.Accounts.Contracts`, implemented by an internal `IdentityAccountStore` in
`ForkFull.Accounts`:

- `CheckPasswordAsync(password)` returns the problems found by Identity's password validators, so the rules stay in
  `AccountsModule.ConfigureIdentity` only.
- `CreateAsync(email, username, password)` returns created with an id, email taken, or username taken.

Alternative: the handler uses `UserManager<AccountUser>` directly. That makes `AccountUser` public and puts
PostgreSQL error handling in Web, against the rule that database code stays in its module.

The interface and its result type first lived in `ForkFull.Accounts`. The owner chose a `.Contracts` project on
December 31, 2026, so `Accounts` has the same structure as `Profiles`, `Recipes` and `Follows`. `AccountsModule`
stays in the main project, as its only public type.

### Finding every problem at once (detail)

Identity's `CreateAsync` stops at password problems and never reaches the others. So the handler runs
`RegisterRules` and `CheckPasswordAsync` first, and calls `CreateAsync` only when both find nothing. A missing
password is checked as an empty one, because Identity's validators throw on `null`.

### Taken emails and usernames (detail)

Identity reports `DuplicateEmail` and `DuplicateUserName`. When two registrations arrive together, both pass that
check and the database refuses one. `IdentityAccountStore` catches the `DbUpdateException` only when PostgreSQL
reports a unique violation on `EmailIndex` or `UserNameIndex`. Any other failure is thrown.

The screens call the second code `handle-taken`. The API uses "username", its public word, and issue 7 maps it.

### Mediator

`Mediator.Abstractions` and `Mediator.SourceGenerator` 3.0.2, in Web only. `AddMediator` uses:

- `ServiceLifetime.Scoped`: the default is singleton, and Identity's services are scoped.
- `GenerateTypesAsInternal = true`: the generated class names our internal messages.
- `Assemblies = [typeof(Program)]`: only Web holds handlers.

### Passwords in memory (detail)

`RegisterCommand` and the request shape are classes, not records. A record's `ToString()` prints every value, so
one log line could reveal a password.

### OpenAPI, Scalar and errors

- `Microsoft.AspNetCore.OpenApi` 10.0.16 (the .NET 10 line) and `Scalar.AspNetCore` 3.6.0, mapped in
  Development only, unless `Documentation:Enabled` is set: `true` maps them in any environment and `false` in none.
  Docker Compose sets it to `true`.
- Scalar's features that use an outside service, such as a request proxy or AI assistant, are turned off.
- `AddProblemDetails`, `UseExceptionHandler` and `UseStatusCodePages` give every error one format.
  `RouteHandlerOptions.ThrowOnBadRequest = false` makes malformed JSON a `400` in Development too.

### Tests

- **Unit:** the rules, and the handler with a fake `IAccountStore`. `ForkFull.Unit.Tests` references Web, which makes
  its internals visible to it.
- **Integration:** `WebApplicationFactory` against the PostgreSQL container from `AccountStoreFixture`. The
  connection string goes in through `UseSetting`, because the module reads it while the app is being built.

## Risks / Trade-offs

- [The compiler does not keep logic out of endpoints] → `AGENTS.md` states the pattern, and this slice is the example.
- [The reserved names and field rules exist in both C# and TypeScript] → a comment in each file points to the other,
  as the password rules already do.
- [Registration reveals whether an email is registered, and each call hashes a password] → rate limiting before the
  app is public. Already open in `decisions.md`.
- [Accounts created now have no name] → only local data exists. Names arrive with `Profiles`, before the screen is
  connected.

## Migration Plan

No database change. To undo, revert the change.
