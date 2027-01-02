---
title: Database migrations
sidebar_position: 5
---

How to change the database with Entity Framework (EF) Core migrations. One set of migrations, in
`backend/src/ForkFull.Database/`, creates the tables of every module.

Each module still owns its tables. It describes them in its own `DbContext`, such as `AccountsDbContext`, and reads and
writes only through that. `ForkFullDbContext` combines those descriptions, and is used for migrations and nothing else.

**The app does not apply migrations when it starts.** `ForkFull.Database` is a small program that applies the pending ones
and stops. Locally, the AppHost and `docker compose up -d --build` run it before the API starts. Everywhere else, apply
them yourself with `dotnet ef database update`. How to run them in production is not decided yet.

## Once per clone

You need Docker and the .NET 10 SDK. From the repository root:

```bash
dotnet tool restore
dotnet build backend/ForkFull.slnx
```

This installs the `dotnet ef` version the project uses, and builds the solution. The `dotnet ef` commands
below that reach the database need PostgreSQL running on port 4640. With Docker running, either start only the database with
`docker compose up -d postgres`, or start the AppHost and leave it running:
`dotnet run --project backend/src/ForkFull.AppHost`. Both use the same data, so run one or the other. Without a first
build, `dotnet ef` fails with "Unable to retrieve project metadata".

## Add a migration

Run every `dotnet ef` command from this folder:

```bash
cd backend/src/ForkFull.Database
```

1. Change the entity, or `Configure` in the module's `DbContext`, such as `AccountsDbContext.cs`.
2. Create the migration, named after what it does:

   ```bash
   dotnet ef migrations add AddSomething
   ```

3. In the new `Migrations/<timestamp>_AddSomething.cs`, change `public partial class` to `internal partial class`.
4. Read the generated `Up` and `Down`. Look for dropped columns or tables: EF may turn a rename into a
   drop and an add, which loses data.
5. Apply the migration to the local database:

   ```bash
   dotnet ef database update
   ```

6. Run the integration tests from the repository root. They apply every migration to a new database:

   ```bash
   dotnet test backend/tests/ForkFull.Integration.Tests
   ```

Commit all the files in `Migrations/` that changed, including the `.Designer.cs` file and
`ForkFullDbContextModelSnapshot.cs`.

## Other commands

| To | Command |
|---|---|
| List migrations, and see which are pending | `dotnet ef migrations list` |
| Check whether the code has changes with no migration | `dotnet ef migrations has-pending-model-changes` |
| Go back to an earlier migration | `dotnet ef database update <MigrationName>` |
| Delete the newest migration | `dotnet ef migrations remove` |
| Write the SQL to a file, to read it | `dotnet ef migrations script --idempotent --output forkfull.sql` |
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
| `The model for context 'ForkFullDbContext' has pending changes` | The code changed without a migration. Add one, then apply it |
| `An error occurred using the connection to database` | Start the AppHost (`dotnet run --project backend/src/ForkFull.AppHost`). If the database does not exist yet, this is only a notice, and `database update` creates it |
| `has already been applied to the database` | Go back to the migration before it, then remove it |
| `relation "AspNetUsers" already exists` | The database was made by the migrations from before January 1, 2027, when they were replaced by one migration, `InitialCreate`. Delete the local database, then update it |

## Add a module's tables

1. Give the module its own `DbContext` with a `Configure` method, as `ProfilesDbContext.cs` does. Name the module's schema on
   every table.
2. Let `ForkFull.Database` see the module's internal types: add it to `InternalsVisibleTo` in the module's project file, and
   reference the module from `ForkFull.Database.csproj`.
3. Call the module's `Configure` in `ForkFullDbContext.cs`. Add any foreign key to another module's table there too.
4. Add the module to `MigrationTests.cs`, which checks that the migrated tables are the ones each module expects.
5. Add a migration.
