var builder = DistributedApplication.CreateBuilder(args);

// Local development database: database "forkfull" on port 4640, the same settings as compose.yaml and
// appsettings.Development.json. Aspire starts it in Docker, so Docker must be running.
// The user and password match appsettings.Development.json, so the dotnet ef commands in AGENTS.md still work.
// A local-only value, never used anywhere else.
var postgresUser = builder.AddParameter("postgres-user", "forkfull");
var postgresPassword = builder.AddParameter("postgres-password", "forkfull_local");

var postgres = builder.AddPostgres("postgres", postgresUser, postgresPassword)
    .WithHostPort(4640)
    // The image and volume compose.yaml uses, so both see the same data. Change both together.
    .WithImageTag("18.6")
    .WithDataVolume("forkfull-postgres-data");

// The name "ForkFull" matches the connection string that the modules read.
var forkfullDatabase = postgres.AddDatabase("ForkFull", "forkfull");

// Apply each module's pending migrations before the API starts. The API itself does not apply them.
var migrateAccounts = AddMigrations("Accounts");
// One after the other, because each one builds the same projects first.
var migrateProfiles = AddMigrations("Profiles").WaitForCompletion(migrateAccounts);

builder.AddDotnetProject("forkfull-web", "../ForkFull.Web/ForkFull.Web.csproj")
    .WithReference(forkfullDatabase)
    .WaitFor(forkfullDatabase)
    .WaitForCompletion(migrateProfiles)
    .WithHttpsEndpoint(port: 4611);

await builder.Build().RunAsync();

IResourceBuilder<ExecutableResource> AddMigrations(string module) =>
    builder.AddExecutable($"migrate-{module.ToLowerInvariant()}", "dotnet", builder.AppHostDirectory)
        .WithArgs(
            "ef", "database", "update",
            "--project", $"../Modules/{module}/ForkFull.{module}",
            "--startup-project", "../ForkFull.Web",
            "--context", $"{module}DbContext")
        .WithReference(forkfullDatabase)
        .WaitFor(forkfullDatabase);
