using ForkFull.Accounts;
using ForkFull.Accounts.Persistence;
using ForkFull.Profiles;
using ForkFull.Profiles.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ForkFull.Integration.Tests;

// One PostgreSQL container for the class, with every module's migrations applied to its main database.
public sealed class DatabaseFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:18").Build();

    public ServiceProvider Services { get; private set; } = null!;

    public string ConnectionString { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        await _postgres.StartAsync();
        // Pooling is off. With it on, a connection left idle between tests was sometimes aborted on Docker
        // Desktop for Windows, and the next test failed with "The I/O operation has been aborted". The cause
        // is not confirmed; with pooling off, 30 runs in a row passed, against about one failure in six before.
        ConnectionString = new NpgsqlConnectionStringBuilder(_postgres.GetConnectionString()) { Pooling = false }.ConnectionString;
        Services = BuildServices(ConnectionString);

        await using var scope = Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<AccountsDbContext>().Database.MigrateAsync();
        await scope.ServiceProvider.GetRequiredService<ProfilesDbContext>().Database.MigrateAsync();
    }

    public async Task DisposeAsync()
    {
        await Services.DisposeAsync();
        await _postgres.DisposeAsync();
    }

    private static ServiceProvider BuildServices(string connectionString)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection([new("ConnectionStrings:ForkFull", connectionString)])
            .Build();

        return new ServiceCollection()
            .AddLogging()
            .AddAccountsModule(configuration)
            .AddProfilesModule(configuration)
            .BuildServiceProvider();
    }
}
