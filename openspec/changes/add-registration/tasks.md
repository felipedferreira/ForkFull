# Tasks

What to build is in [specs/](specs/); how is in [design.md](design.md). Write each test before the code it covers.
Integration tests need Docker running. Do not commit, push or open a pull request until asked.

## 1. API foundation and Scalar

In `backend/src/ForkFull.Web/` unless noted.

- [x] 1.1 Add `Microsoft.AspNetCore.Mvc.Testing` 10.0.16 to `ForkFull.Integration.Tests`, expose the connection string of `AccountStoreFixture`, and add a helper that starts the app in a given environment with `UseSetting`. Verify: a test gets a `404` from an unknown address
- [x] 1.2 Add problem details, the exception handler, status code pages and `ThrowOnBadRequest = false` to `Program.cs`. Verify: a test shows that an unknown address returns a `404` problem document
- [x] 1.3 Add `Microsoft.AspNetCore.OpenApi` 10.0.16 and `Scalar.AspNetCore` 3.6.0, map both in Development only, turn off Scalar's outside services, and set `launchUrl` to `scalar`. Verify: tests show `/scalar` and `/openapi/v1.json` return `200` in Development and `404` in Production
- [x] 1.4 Add the Scalar address to `README.md` (replacing "has no endpoints yet") and `AGENTS.md`. Verify: the address opens when the app is started as each file describes
- [x] 1.5 Make the documentation switchable: `Documentation:Enabled` turns `/scalar` and `/openapi/v1.json` on or off in any environment, and unset means Development only. Set it to `true` in `compose.yaml`. Verify: tests show the pages are served in Production when `true` and return `404` in Development when `false`, and the Production default still returns `404`

## 2. Account store interface

In `backend/src/Modules/Accounts/ForkFull.Accounts/`.

- [x] 2.1 Add the public `IAccountStore` and its result type, the internal `IdentityAccountStore`, and a scoped registration in `AccountsModule`. Verify: integration tests cover created, email taken in other letter case, username taken, and both taken (email reported); a unit test covers `CheckPasswordAsync` with several broken rules
- [x] 2.2 Map unique violations on `EmailIndex` and `UserNameIndex` to "taken", and let other failures through. Verify: integration tests that skip Identity's own check get "taken" for each index
- [x] 2.3 In `AccountsModuleTests.cs`, replace `Only_the_module_class_is_public` with the exact list of allowed public types. Verify: `dotnet test backend/tests/ForkFull.Unit.Tests` passes, and `AccountUser` and `AccountsDbContext` are still `internal`
- [x] 2.4 Move `IAccountStore` and `CreateAccountResult` to a new project, `ForkFull.Accounts.Contracts`, that `ForkFull.Accounts` references, and update the docs. Verify: a unit test shows `AccountsModule` is the only public type in `ForkFull.Accounts`, and `dotnet test backend/ForkFull.slnx` passes

## 3. Registration slice

In `backend/src/ForkFull.Web/Features/Accounts/Register/` unless noted.

- [x] 3.1 Reference `ForkFull.Web` from `ForkFull.Unit.Tests`, with `InternalsVisibleTo`. Add `RegisterRules` and `ReservedUsernames`, and a comment in `ReservedUsernames.cs` and `reservedHandles.ts` that points to the other. Verify: unit tests cover every scenario under "Email rules", "Username rules" and "Reserved usernames", and the two lists hold the same names
- [x] 3.2 Add `Mediator.Abstractions` and `Mediator.SourceGenerator` 3.0.2 to Web and call `AddMediator` as the design describes. Add `RegisterCommand`, `RegisterResult` and `RegisterHandler`. Verify: unit tests with a fake `IAccountStore` show a normalized email, all errors collected, nothing created for bad input, and each "taken" result passed on
- [x] 3.3 Add `RegisterEndpoint` with its OpenAPI details, and map it in `Program.cs`. Verify: integration tests over HTTP cover the scenarios for success, several invalid fields, missing fields, malformed JSON, a taken email and username, and an unreachable database in Production (a `500` without exception text)
- [x] 3.4 Test registrations at the same moment, once for email and once for username. Verify: one `201` and one `409` with the right code each time, in 10 runs in a row
- [x] 3.5 Test privacy by capturing the logs of a successful, an invalid and a taken registration. Verify: no log line has the email or password, no answer has the password, and success sets no cookie
- [x] 3.6 Test the OpenAPI document. Verify: it lists `POST /api/accounts` with its fields and its `201`, `400` and `409` answers
- [x] 3.7 Document the pattern in `AGENTS.md` (`Features/<Module>/<Feature>/`, thin endpoint, logic in the handler, modules reached through their public interfaces, Mediator in Web only) and `architecture.md` (module responsibilities, test references, current state). Verify: neither says there are no endpoints or that `ForkFull.Unit.Tests` references only the modules
- [x] 3.8 Update `authentication/decisions.md`, `overview.md`, `account-access.mdx` and `BuildOrder/plan.ts`: register exists, issue 12 is done, and issue 2 is in progress with the username check, suggestions and profile still open. Verify: `bun run lint`, `bun run typecheck` and `bun run build` pass in `frontend/apps/knowledge-base/`

## 4. Final check

- [x] 4.1 Run everything together. Verify: `dotnet build backend/ForkFull.slnx` adds no warnings, and `dotnet test backend/ForkFull.slnx` and, from `frontend/`, `bun run check` pass
- [x] 4.2 Start the AppHost and use https://localhost:4611/scalar to register an account, register it again, and send a bad password with a reserved username. Verify: `201`, `409` and `400` naming both fields; the browser sends requests only to the API; the saved row holds a password hash
- [x] 4.3 Stop the AppHost and run `docker compose up -d --build`. Verify: the images build and `/scalar` opens

## Workflow follow-up

- Archive `add-accounts-identity`, then this change, once each is reviewed.
- Issue 2 stays open for the username check, suggestions and saving the profile.
