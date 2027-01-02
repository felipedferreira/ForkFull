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

// Applies pending migrations before the API starts. The API itself does not apply them.
var migrations = builder.AddDotnetProject("migrate-database", "../ForkFull.Database/ForkFull.Database.csproj")
    .WithReference(forkfullDatabase)
    .WaitFor(forkfullDatabase);

builder.AddDotnetProject("forkfull-web", "../ForkFull.Web/ForkFull.Web.csproj")
    .WithReference(forkfullDatabase)
    .WaitFor(forkfullDatabase)
    .WaitForCompletion(migrations)
    .WithHttpsEndpoint(port: 4611);

await builder.Build().RunAsync();
