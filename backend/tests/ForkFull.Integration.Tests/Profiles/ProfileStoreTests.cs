using ForkFull.Profiles;
using ForkFull.Profiles.Contracts;
using ForkFull.Profiles.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ForkFull.Integration.Tests.Profiles;

public sealed class ProfileStoreTests(DatabaseFixture fixture) : IClassFixture<DatabaseFixture>
{
    [Fact]
    public async Task The_migration_creates_the_profiles_schema()
    {
        await using var scope = fixture.Services.CreateAsyncScope();
        var database = scope.ServiceProvider.GetRequiredService<ProfilesDbContext>().Database;

        var tables = await database
            .SqlQuery<string>($"SELECT table_name::text AS \"Value\" FROM information_schema.tables WHERE table_schema = 'profiles' ORDER BY table_name")
            .ToListAsync();

        Assert.Equal(["Profiles", "__EFMigrationsHistory"], tables.Order(StringComparer.Ordinal));
        Assert.Empty(await database.GetPendingMigrationsAsync());
    }

    [Fact]
    public async Task A_profile_is_saved_under_its_account()
    {
        var accountId = Guid.NewGuid();

        await Create(accountId, "Ana", "Ribeiro");

        var saved = await Find(accountId);
        Assert.Equal("Ana", saved?.FirstName);
        Assert.Equal("Ribeiro", saved?.LastName);
    }

    [Fact]
    public async Task A_second_profile_for_an_account_is_refused()
    {
        var accountId = Guid.NewGuid();
        await Create(accountId, "Ana", "Ribeiro");

        await Assert.ThrowsAsync<DbUpdateException>(() => Create(accountId, "Other", "Name"));

        Assert.Equal("Ana", (await Find(accountId))?.FirstName);
    }

    [Theory]
    [InlineData(null, "Ribeiro")]
    [InlineData("Ana", null)]
    public async Task A_profile_without_a_name_is_refused(string? firstName, string? lastName) =>
        await Assert.ThrowsAsync<DbUpdateException>(() => Create(Guid.NewGuid(), firstName!, lastName!));

    private async Task Create(Guid accountId, string firstName, string lastName)
    {
        await using var scope = fixture.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<IProfileStore>().CreateAsync(accountId, firstName, lastName);
    }

    private async Task<Profile?> Find(Guid accountId)
    {
        await using var scope = fixture.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<ProfilesDbContext>().Profiles.FindAsync(accountId);
    }
}
