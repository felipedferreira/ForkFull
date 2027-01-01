---
title: Database migrations
sidebar_position: 5
---

How to change the database with Entity Framework (EF) Core migrations. Each module owns its tables and
its migrations. `Accounts` and `Profiles` have a database so far. The examples use `Accounts`; for another module, change
the folder and the `DbContext` name.

**The app does not apply migrations when it starts.** Locally, the AppHost runs `dotnet ef database update`
for each module before the API starts, so pending migrations are applied each time the AppHost
starts. `docker compose up -d --build` does the same with a container that runs before the API. Everywhere else, apply them yourself with `dotnet ef database update`. How to run them in
production is not decided yet.

## Once per clone

You need Docker and the .NET 10 SDK. From the repository root:

```bash
dotnet tool restore
dotnet build backend/ForkFull.slnx
```

This installs the `dotnet ef` version the project uses, and builds the solution. The `dotnet ef` commands
below need PostgreSQL running on port 4640. With Docker running, either start only the database with
`docker compose up -d postgres`, or start the AppHost and leave it running:
`dotnet run --project backend/src/ForkFull.AppHost`. Both use the same data, so run one or the other. Without a first build, `dotnet ef` fails with "Unable to retrieve project metadata".

## Add a migration

Run every `dotnet ef` command from the module's folder:

```bash
cd backend/src/Modules/Accounts/ForkFull.Accounts
```

1. Change the entity or `Persistence/AccountsDbContext.cs`.
2. Create the migration, named after what it does:

   ```bash
   dotnet ef migrations add AddSomething --startup-project ../../../ForkFull.Web --context AccountsDbContext
   ```

3. In the new `Persistence/Migrations/<timestamp>_AddSomething.cs`, change `public partial class` to
   `internal partial class`. Module types stay internal, and a unit test fails if you forget.
4. Read the generated `Up` and `Down`. Look for dropped columns or tables: EF may turn a rename into a
   drop and an add, which loses data.
5. Apply the migration to the local database:

   ```bash
   dotnet ef database update --startup-project ../../../ForkFull.Web --context AccountsDbContext
   ```

6. Run the integration tests from the repository root. They apply every migration to a new database:

   ```bash
   dotnet test backend/tests/ForkFull.Integration.Tests
   ```

Commit all the files in `Persistence/Migrations/` that changed, including the `.Designer.cs` file and
`AccountsDbContextModelSnapshot.cs`.

## Other commands

Each one also needs `--startup-project ../../../ForkFull.Web --context AccountsDbContext`.

| To | Command |
|---|---|
| List migrations, and see which are pending | `dotnet ef migrations list` |
| Check whether the code has changes with no migration | `dotnet ef migrations has-pending-model-changes` |
| Go back to an earlier migration | `dotnet ef database update <MigrationName>` |
| Delete the newest migration | `dotnet ef migrations remove` |
| Write the SQL to a file, to read it | `dotnet ef migrations script --idempotent --output accounts.sql` |
| Delete the local database and everything in it | `dotnet ef database drop` |

After `database drop`, run `database update` to create the database again.

## Undo a migration

- **Not merged yet:** if you have applied it, go back to the migration before it with
  `database update <MigrationName>`. Then run `migrations remove`, which refuses while the migration is
  still applied.
- **Already merged:** leave it, and add a new migration that reverses it. Other databases may already
  have it.

## When something fails

| Message | What to do |
|---|---|
| `Unable to retrieve project metadata` | Build the solution once |
| `More than one DbContext was found` | Add `--context`, such as `--context AccountsDbContext` |
| `The model for context 'AccountsDbContext' has pending changes` | The code changed without a migration. Add one, then apply it |
| `An error occurred using the connection to database` | Start the AppHost (`dotnet run --project backend/src/ForkFull.AppHost`). If the database does not exist yet, this is only a notice, and `database update` creates it |
| `has already been applied to the database` | Go back to the migration before it, then remove it |

## In another module

The first migration of a module also needs `--output-dir Persistence/Migrations`. Give the module its own
schema and keep its migrations history there, as `AccountsModule.cs` does. Then add the module to everything that
applies migrations:

- `backend/src/ForkFull.AppHost/Program.cs`
- `backend/Dockerfile`, both the bundle and the entry point
- `backend/tests/ForkFull.Integration.Tests/DatabaseFixture.cs`
