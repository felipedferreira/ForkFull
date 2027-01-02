using ForkFull.Accounts.Persistence;
using ForkFull.Database;
using ForkFull.Profiles.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ForkFull.Integration.Tests.Migrations;

public sealed class MigrationTests(DatabaseFixture fixture) : IClassFixture<DatabaseFixture>
{
    [Fact]
    public async Task The_migrations_create_every_modules_tables()
    {
        await using var database = fixture.CreateMigrationContext();

        Assert.Equal(
            [
                "accounts.AspNetUserClaims",
                "accounts.AspNetUserLogins",
                "accounts.AspNetUserTokens",
                "accounts.AspNetUsers",
                "profiles.Profiles",
                "public.__EFMigrationsHistory",
            ],
            await Tables(database));
    }

    [Fact]
    public async Task Migrating_twice_changes_nothing()
    {
        await using var database = fixture.CreateMigrationContext();
        var before = await Tables(database);

        await database.Database.MigrateAsync();

        Assert.Equal(before, await Tables(database));
        Assert.Empty(await database.Database.GetPendingMigrationsAsync());
    }

    // The tables come from ForkFullDbContext, but each module reads and writes through its own context.
    [Theory]
    [InlineData(typeof(AccountsDbContext))]
    [InlineData(typeof(ProfilesDbContext))]
    public async Task The_migrated_tables_are_the_ones_the_module_expects(Type moduleContext)
    {
        await using var database = fixture.CreateMigrationContext();
        await using var scope = fixture.Services.CreateAsyncScope();
        var module = (DbContext)scope.ServiceProvider.GetRequiredService(moduleContext);

        var expected = Statements(module);

        Assert.NotEmpty(expected);
        Assert.Empty(expected.Except(Statements(database)));
    }

    // Leaves out the foreign key between modules, which only ForkFullDbContext knows about.
    private static string[] Statements(DbContext context) =>
        context.Database.GenerateCreateScript()
            .ReplaceLineEndings("\n")
            .Replace(
                """
                ,
                    CONSTRAINT "FK_Profiles_AspNetUsers_AccountId" FOREIGN KEY ("AccountId") REFERENCES accounts."AspNetUsers" ("Id") ON DELETE CASCADE
                """.ReplaceLineEndings("\n"),
                "")
            .Split(";\n", StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    private static async Task<string[]> Tables(ForkFullDbContext database)
    {
        var tables = await database.Database
            .SqlQuery<string>($"SELECT table_schema || '.' || table_name AS \"Value\" FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog', 'information_schema')")
            .ToListAsync();

        return [.. tables.Order(StringComparer.Ordinal)];
    }
}
