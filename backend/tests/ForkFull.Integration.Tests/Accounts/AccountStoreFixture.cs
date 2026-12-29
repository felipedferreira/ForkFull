using ForkFull.Accounts;
using ForkFull.Accounts.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Testcontainers.PostgreSql;

namespace ForkFull.Integration.Tests.Accounts;

// One PostgreSQL container for the class, with the migration applied to its main database.
public sealed class AccountStoreFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("postgres:18").Build();

    public ServiceProvider Services { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        await _postgres.StartAsync();
        Services = BuildServices(_postgres.GetConnectionString());

        await using var scope = Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<AccountsDbContext>().Database.MigrateAsync();
    }

    public async Task DisposeAsync()
    {
        await Services.DisposeAsync();
        await _postgres.DisposeAsync();
    }

    public async Task<ServiceProvider> ServicesForEmptyDatabase(string name)
    {
        await using (var connection = new NpgsqlConnection(_postgres.GetConnectionString()))
        {
            await connection.OpenAsync();
            await using var command = new NpgsqlCommand($"CREATE DATABASE {name}", connection);
            await command.ExecuteNonQueryAsync();
        }

        return BuildServices(new NpgsqlConnectionStringBuilder(_postgres.GetConnectionString()) { Database = name }.ConnectionString);
    }

    private static ServiceProvider BuildServices(string connectionString) =>
        new ServiceCollection()
            .AddLogging()
            .AddAccountsModule(new ConfigurationBuilder()
                .AddInMemoryCollection([new("ConnectionStrings:ForkFull", connectionString)])
                .Build())
            .BuildServiceProvider();
}
