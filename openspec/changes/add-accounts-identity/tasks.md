# Tasks

Set up ASP.NET Core Identity in the `Accounts` module (issue 12), and bring the sign-up screen's
password check in line with it. What to build is in [specs/](specs/); how is in [design.md](design.md).

**Stack:** .NET 10, ASP.NET Core Identity and EF Core 10.0.16, Npgsql.EntityFrameworkCore.PostgreSQL
10.0.4, Testcontainers.PostgreSql 4.17.0, xUnit 2.9.3.

## Ask the owner first

- **Uncommitted work.** `feat/accounts-identity` holds uncommitted frontend, docs and OpenSpec work.
  Groups 4 and 5 edit some of the same files, so ask how to handle it before starting.
- **Docker.** Group 3 needs Docker running and pulls `postgres:18`. Ask before starting either.
- **Common-password list.** Do not download it until the owner approves the source (2.2). On December 28,
  2026 the owner chose a short list for now: the eight passwords in `Common_passwords_are_refused`.
- **Commits.** Do not commit, push or open a pull request until asked. Then use the `commit-code`
  skill. Each group has a suggested message.

## Rules for every group

- Every type in `ForkFull.Accounts` is `internal`, except `AccountsModule`. No new project references.
- Out of scope: endpoints, cookies, email, token providers, connecting screens to the API, any code in
  `Profiles`.
- Delete a project's `Placeholder.cs` once it has real code.

## 1. Module registration, user store and lockout configuration

**Files**, in `backend/src/Modules/Accounts/ForkFull.Accounts/` unless noted:
- Create: `AccountsModule.cs`, `AccountUser.cs`, `AccountsLockoutOptions.cs`, `Persistence/AccountsDbContext.cs`
- Create, in `backend/tests/ForkFull.Unit.Tests/Accounts/`: `AccountsServices.cs`, `AccountsModuleTests.cs`
- Modify: `ForkFull.Accounts.csproj`
- Delete: both projects' `Placeholder.cs`

**Interfaces it produces:**
- `public static IServiceCollection AddAccountsModule(this IServiceCollection services, IConfiguration configuration)` on `public static class AccountsModule`, namespace `ForkFull.Accounts`
- `internal sealed class AccountUser : IdentityUser<Guid>`
- `internal sealed class AccountsDbContext : IdentityUserContext<AccountUser, Guid>`, with `internal const string Schema = "accounts"`
- `internal sealed class AccountsLockoutOptions`: `const string Section = "Accounts:Lockout"`, `int MaxFailedAttempts = 3`, `int DurationMinutes = 5`
- Test helper `static ServiceProvider AccountsServices.Build(params (string Key, string Value)[] settings)`: in-memory configuration with a dummy `ConnectionStrings:ForkFull` (nothing connects), plus `AddLogging()` and `AddAccountsModule`

- [x] 1.1 Set up the csproj: `<FrameworkReference Include="Microsoft.AspNetCore.App" />`, the packages `Microsoft.AspNetCore.Identity.EntityFrameworkCore` 10.0.16 and `Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.4, and `InternalsVisibleTo` for `ForkFull.Unit.Tests` and `ForkFull.Integration.Tests`. Verify: `dotnet build backend/ForkFull.slnx` passes
- [x] 1.2 Write the failing tests below in `AccountsModuleTests.cs`. Verify: the test project does not build, because `AddAccountsModule` does not exist
- [x] 1.3 Implement the interfaces above, as described under the tests. Verify: `dotnet test backend/tests/ForkFull.Unit.Tests` passes

`Identity(settings)` is a private helper that returns
`AccountsServices.Build(settings).GetRequiredService<IOptions<IdentityOptions>>().Value`. `Start(settings)`
runs the startup validation, `AccountsServices.Build(settings).GetRequiredService<IStartupValidator>().Validate()`,
so a test fails if options are validated only on first use.

```csharp
[Fact] public void Lockout_defaults_to_3_attempts_and_5_minutes()
{
    var lockout = Identity().Lockout;
    Assert.Equal(3, lockout.MaxFailedAccessAttempts);
    Assert.Equal(TimeSpan.FromMinutes(5), lockout.DefaultLockoutTimeSpan);
    Assert.True(lockout.AllowedForNewUsers);
}

[Fact] public void Lockout_reads_configuration()
{
    var lockout = Identity(("Accounts:Lockout:MaxFailedAttempts", "4"), ("Accounts:Lockout:DurationMinutes", "10")).Lockout;
    Assert.Equal(4, lockout.MaxFailedAccessAttempts);
    Assert.Equal(TimeSpan.FromMinutes(10), lockout.DefaultLockoutTimeSpan);
}

[Fact] public void A_missing_lockout_value_falls_back_on_its_own()
{
    var lockout = Identity(("Accounts:Lockout:MaxFailedAttempts", "4")).Lockout;
    Assert.Equal(4, lockout.MaxFailedAccessAttempts);
    Assert.Equal(TimeSpan.FromMinutes(5), lockout.DefaultLockoutTimeSpan);
}

[Theory]
[InlineData("MaxFailedAttempts", "0")]
[InlineData("MaxFailedAttempts", "-1")]
[InlineData("DurationMinutes", "0")]
[InlineData("DurationMinutes", "-1")]
public void A_lockout_value_below_1_stops_startup(string name, string value)
{
    var error = Assert.Throws<OptionsValidationException>(() => Start(($"Accounts:Lockout:{name}", value)));
    Assert.Contains(name, error.Message);
}

[Theory]
[InlineData("MaxFailedAttempts")]
[InlineData("DurationMinutes")]
public void A_lockout_value_that_is_not_a_number_stops_startup(string name)
{
    var error = Assert.Throws<InvalidOperationException>(() => Start(($"Accounts:Lockout:{name}", "abc")));
    Assert.Contains(name, error.Message);
}

[Fact] public void User_options_match_the_username_and_email_rules()
{
    var user = Identity().User;
    Assert.Equal("abcdefghijklmnopqrstuvwxyz0123456789._-", user.AllowedUserNameCharacters);
    Assert.True(user.RequireUniqueEmail);
}

[Fact] public void A_missing_connection_string_is_reported_by_name()
{
    var error = Assert.Throws<InvalidOperationException>(() =>
        new ServiceCollection().AddAccountsModule(new ConfigurationBuilder().Build()));
    Assert.Contains("ConnectionStrings:ForkFull", error.Message);
}

[Fact] public void Only_the_module_class_is_public() =>
    Assert.Equal([typeof(AccountsModule)], typeof(AccountsModule).Assembly.GetExportedTypes());
```

Use `AddIdentityCore<AccountUser>().AddEntityFrameworkStores<AccountsDbContext>()`. Bind the lockout
options with one `.Validate(...)` per setting, each with a message that names it, and
`.ValidateOnStart()`. Copy them into `IdentityOptions.Lockout` through
`Configure<IOptions<AccountsLockoutOptions>>`, and set `AllowedForNewUsers`. In the context: `HasDefaultSchema(Schema)`, a unique index on
`NormalizedEmail` named `EmailIndex`, and the migrations history table `__EFMigrationsHistory` in the
same schema.

Suggested commit: `feat(accounts): set up Identity with configurable lockout`

## 2. Password rules

**Files**, in `backend/src/Modules/Accounts/ForkFull.Accounts/` unless noted:
- Create: `Passwords/CommonPasswordValidator.cs`, `Passwords/common-passwords.txt`, `Passwords/THIRD-PARTY-NOTICES.md`
- Create: `backend/tests/ForkFull.Unit.Tests/Accounts/PasswordRulesTests.cs`
- Modify: `AccountsModule.cs`, `ForkFull.Accounts.csproj` (`EmbeddedResource`)

**Interfaces:**
- Consumes: `AccountsServices.Build`, `AccountUser`
- Produces: `internal sealed class CommonPasswordValidator : IPasswordValidator<AccountUser>`, error code `CommonPassword`, description `That password is easy to guess. Try random words with a number and a symbol.`

- [x] 2.1 Write the failing tests below in `PasswordRulesTests.cs`. Verify: they fail, because Identity's default rules still apply and nothing checks for common passwords
- [ ] 2.2 Get the list. Ask the owner to approve the source before downloading. Proposed: `Passwords/Common-Credentials/100k-most-used-passwords-NCSC.txt` in `danielmiessler/SecLists` (about 0.8 MB, MIT). Verify: it is saved as `common-passwords.txt`, contains the eight different passwords in `Common_passwords_are_refused` (append any that are missing), and `THIRD-PARTY-NOTICES.md` records its source and licence
- [x] 2.3 Set the password options from the design and register the validator with `AddPasswordValidator<CommonPasswordValidator>()`. Load the embedded list once into a `HashSet<string>` with `StringComparer.OrdinalIgnoreCase`. Verify: `dotnet test backend/tests/ForkFull.Unit.Tests` passes

A helper `Task<string[]> ErrorCodes(string password)` resolves `UserManager<AccountUser>` in a scope,
runs every entry of `manager.PasswordValidators` and returns the error codes. Each refused password
breaks one rule only, so the test shows which rule refused it.

```csharp
[Theory]
[InlineData("zqkv7m!", "PasswordTooShort")]                    // 7 characters
[InlineData("zqkvmwp!", "PasswordRequiresDigit")]
[InlineData("zqkvmwp7", "PasswordRequiresNonAlphanumeric")]
[InlineData("p@ssw0rd", "CommonPassword")]                     // meets every other rule
[InlineData("P@SSW0RD", "CommonPassword")]
public async Task Each_rule_refuses_on_its_own(string password, string code) =>
    Assert.Equal([code], await ErrorCodes(password));

[Theory]
[InlineData("zqkvmw7!")]                                       // exactly 8, no uppercase letter
[InlineData("ZQKVMW7!")]                                       // no lowercase letter
[InlineData("7!7!7!7!")]                                       // few different characters
[InlineData("correct horse battery 9")]                        // a space is a symbol
public async Task Passwords_that_meet_every_rule_are_accepted(string password) =>
    Assert.Empty(await ErrorCodes(password));

// Every entry the sign-up screen refuses, and one in capitals.
[Theory]
[InlineData("password")] [InlineData("12345678")] [InlineData("123456789")] [InlineData("qwertyui")]
[InlineData("iloveyou")] [InlineData("password1")] [InlineData("11111111")] [InlineData("p@ssw0rd")]
[InlineData("PASSWORD1")]
public async Task Common_passwords_are_refused(string password) =>
    Assert.Contains("CommonPassword", await ErrorCodes(password));
```

Suggested commit: `feat(accounts): add the password rules`

## 3. Web wiring, migration and local database

**Files:**
- Create: `compose.yaml` and a `dotnet-ef` tool manifest at the repo root
- Create, in `backend/src/Modules/Accounts/ForkFull.Accounts/Persistence/`: `AccountsMigrator.cs`, `Migrations/` (generated)
- Create: `backend/tests/ForkFull.Integration.Tests/Accounts/AccountStoreTests.cs`
- Modify, in `backend/src/ForkFull.Web/`: `Program.cs`, `ForkFull.Web.csproj`, `appsettings.json`, `appsettings.Development.json`
- Modify: `AccountsModule.cs`, `ForkFull.Integration.Tests.csproj`
- Delete: the integration project's `Placeholder.cs`

**Interfaces:**
- Consumes: `AddAccountsModule`, `AccountsDbContext`, `AccountUser`
- Produces: `internal sealed class AccountsMigrator(IServiceScopeFactory scopes, IHostEnvironment environment) : IHostedService`, registered by `AddAccountsModule`; migration `InitialIdentity`

- [x] 3.1 Write the failing tests in the table below. Add `Testcontainers.PostgreSql` 4.17.0. A class fixture (`IAsyncLifetime`) starts `new PostgreSqlBuilder("postgres:18").Build()`, builds the module's services with that connection string and calls `Database.MigrateAsync()`. Each test uses its own email and username. Verify: the project does not build, because `AccountsMigrator` does not exist
- [x] 3.2 Wire the app: `Program.cs` calls `builder.Services.AddAccountsModule(builder.Configuration)`. `appsettings.json` gets the `Accounts:Lockout` block from the design. `appsettings.Development.json` gets `ConnectionStrings:ForkFull` = `Host=localhost;Port=4640;Database=forkfull;Username=forkfull;Password=forkfull_local`. Verify: `dotnet build backend/src/ForkFull.Web` passes (the tests from 3.1 do not build until 3.5)
- [x] 3.3 Create `compose.yaml`: `postgres:18` with the same database, user and password, published on `127.0.0.1:4640:5432`, with a named volume at `/var/lib/postgresql`. Ask the owner before starting Docker. Verify: after `docker compose up -d`, `docker compose ps` shows PostgreSQL running on port 4640
- [x] 3.4 Create the migration with the command below. Verify: `Persistence/Migrations/` holds `InitialIdentity`, and its generated `public partial class` is changed to `internal`
- [x] 3.5 Implement `AccountsMigrator`: in `StartAsync`, when `environment.IsDevelopment()`, create a scope and call `Database.MigrateAsync`. Verify: `dotnet test backend/ForkFull.slnx` passes, including `Only_the_module_class_is_public`
- [x] 3.6 Run the app with `dotnet run --project backend/src/ForkFull.Web`. Verify: it starts on http://localhost:4610 and the log shows `InitialIdentity` applied; a second run starts and applies nothing
- [x] 3.7 Run the app with the environment variable `Accounts__Lockout__MaxFailedAttempts` set to `0`, then remove the variable. Verify: the app does not start, and the error names `MaxFailedAttempts`

| Test | Assertion |
|---|---|
| `The_migration_creates_the_accounts_schema` | `information_schema.tables` lists `AspNetUsers` and `__EFMigrationsHistory` under schema `accounts` |
| `Migrating_twice_changes_nothing` | a second `MigrateAsync()` succeeds and there are no pending migrations |
| `A_user_can_be_saved` | `CreateAsync` with username `cook.one_2-b` and password `correct horse battery 9` succeeds, `FindByEmailAsync` finds the user, and `PasswordHash` does not contain the password |
| `The_same_email_is_refused` | creating `cook@example.com` twice fails the second time with `DuplicateEmail` |
| `The_same_email_in_other_case_is_refused` | after `case@example.com`, creating `CASE@Example.com` fails with `DuplicateEmail` |
| `The_database_refuses_a_duplicate_email` | adding two users with one `NormalizedEmail` straight through the context throws `DbUpdateException` |
| `A_username_with_capitals_is_refused` | `CreateAsync` with `CookOne` fails with `InvalidUserName` |
| `The_third_failed_attempt_locks_the_account` | after 2 `AccessFailedAsync` calls `IsLockedOutAsync` is `false`; after the third it is `true`, and `LockoutEnd` is about 5 minutes away |
| `The_migrator_migrates_in_Development` | with a `Development` environment and an empty database, `StartAsync` creates `AspNetUsers` |
| `The_migrator_does_nothing_outside_Development` | with a `Production` environment and another empty database, `StartAsync` creates no tables |

For 3.4, add `Microsoft.EntityFrameworkCore.Design` 10.0.16 to `ForkFull.Web` with
`PrivateAssets="all"`, install `dotnet-ef` 10.0.16 as a local tool, then run from the repo root:

```powershell
dotnet ef migrations add InitialIdentity --project backend/src/Modules/Accounts/ForkFull.Accounts --startup-project backend/src/ForkFull.Web --context AccountsDbContext --output-dir Persistence/Migrations
```

Issue 2 must turn the `DbUpdateException` for a duplicate email into "email taken".

Suggested commit: `feat(accounts): add the PostgreSQL store and first migration`

## 4. Sign-up screen password rules

**Files**, in `frontend/apps/forkfull-ui/src/auth/`: `validation.ts`, `validation.test.ts`,
`pages/SignUpPage.tsx`, `pages/SignUpPage.test.tsx`. The copy and check order are in the design.

- [x] 4.1 Write the failing tests in `validation.test.ts`: one for each message in the design, `password` and `P@SSW0RD` both reported as common, and `zqkvmw7!`, `ZQKVMW7!` and `correct horse battery 9` accepted. Replace `kx7mq2vz` and `kx7mq2v`, which no longer show what they test. Verify: `bun run test` fails on the new cases only
- [x] 4.2 Update `passwordProblem` in `validation.ts`, and add `p@ssw0rd` to `COMMON_PASSWORDS`. Verify: `validation.test.ts` passes
- [x] 4.3 Update the hint and success text in `SignUpPage.tsx`, and pass `announce` as the design describes. In `SignUpPage.test.tsx`, replace the passwords `kx7mq2vz` and `testpass123` with `zqkvmw7!`, and add tests for the hint, for a refused password that requests no account, and for the status text changing from one problem to the next. Log-in tests stay as they are. Verify: `bun run check` passes from `frontend/`
- [x] 4.4 Check the password field in the browser at 320px and 375px, in light and dark, and at 320px with 200% text. Verify: the hint and every error wrap without clipping or horizontal scroll

Suggested commit: `feat(ui): ask for a number and a symbol in passwords`

## 5. Documentation

**Files:** `AGENTS.md` and, in `frontend/apps/knowledge-base/docs/`: `authentication/decisions.md`,
`authentication/overview.md`, `architecture.md`

- [x] 5.1 Update `decisions.md`. Under Decided, add password storage (Identity, PostgreSQL), lockout (3 failed attempts, 5 minutes, both configurable) and `Profiles` as the owner of names and cuisines, dated December 27, 2026, and change the password row to the new rules, dated December 28, 2026. Move "no character-type rules" to Replaced. Under Open, remove "Password storage" and "Data ownership", and leave only rate limits in "Abuse protection". Verify: a search for "character-type" finds only the Replaced entry
- [x] 5.2 Update the status table and the password rule in `overview.md`, along with its line saying the `Accounts` module has no code, and rewrite "Current state" in `architecture.md`. Verify: neither page says there is no database, no tests or no required character types
- [x] 5.3 In `AGENTS.md`, add `docker compose up -d` (PostgreSQL, port 4640), that integration tests need Docker, and the migration command. Verify: each command runs as written
- [x] 5.4 Build the docs. Verify: `bun run lint`, `bun run typecheck` and `bun run build` pass in `frontend/apps/knowledge-base/`

Suggested commit: `docs: record the Accounts identity decisions`

## 6. Final check

- [x] 6.1 Run everything together. Verify: `dotnet build backend/ForkFull.slnx`, `dotnet test backend/ForkFull.slnx` and, from `frontend/`, `bun run check` all pass

## Workflow follow-up

- Listen to the password field with a screen reader: submit `password`, then fix it. Each new message
  should be heard once.
- When issue 12 closes, update the build order in `account-access.mdx` and `BuildOrder/plan.ts`.
