using ForkFull.Accounts;
using ForkFull.Accounts.Contracts;
using ForkFull.Profiles;
using ForkFull.Profiles.Contracts;
using ForkFull.Profiles.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace ForkFull.Integration.Tests.Profiles;

// The tests share one database, so each uses its own account.
public sealed class ProfileStoreTests(DatabaseFixture fixture) : IClassFixture<DatabaseFixture>
{
    [Fact]
    public async Task A_profile_is_saved_under_its_account_with_its_own_id()
    {
        var accountId = await CreateAccount("saved");

        await Create(accountId, "Ana", "Ribeiro");

        var saved = await Find(accountId);
        Assert.NotNull(saved);
        Assert.NotEqual(Guid.Empty, saved.Id);
        Assert.NotEqual(accountId, saved.Id);
        Assert.Equal("Ana", saved.FirstName);
        Assert.Equal("Ribeiro", saved.LastName);
    }

    [Fact]
    public async Task A_second_profile_for_an_account_is_refused()
    {
        var accountId = await CreateAccount("second");
        await Create(accountId, "Ana", "Ribeiro");

        await AssertRefused(PostgresErrorCodes.UniqueViolation, () => Create(accountId, "Other", "Name"));

        Assert.Equal("Ana", (await Find(accountId))?.FirstName);
    }

    [Fact]
    public async Task A_profile_without_an_account_is_refused() =>
        await AssertRefused(PostgresErrorCodes.ForeignKeyViolation, () => Create(Guid.NewGuid(), "Ana", "Ribeiro"));

    [Fact]
    public async Task Deleting_an_account_deletes_its_profile()
    {
        var accountId = await CreateAccount("deleted");
        await Create(accountId, "Ana", "Ribeiro");

        await using (var scope = fixture.Services.CreateAsyncScope())
        {
            var users = scope.ServiceProvider.GetRequiredService<UserManager<AccountUser>>();
            var account = await users.FindByIdAsync(accountId.ToString());
            Assert.True((await users.DeleteAsync(account!)).Succeeded);
        }

        Assert.Null(await Find(accountId));
    }

    [Theory]
    [InlineData("no-first-name", null, "Ribeiro")]
    [InlineData("no-last-name", "Ana", null)]
    public async Task A_profile_without_a_name_is_refused(string username, string? firstName, string? lastName)
    {
        var accountId = await CreateAccount(username);

        await Assert.ThrowsAsync<DbUpdateException>(() => Create(accountId, firstName!, lastName!));
    }

    private static async Task AssertRefused(string code, Func<Task> save)
    {
        var error = await Assert.ThrowsAsync<DbUpdateException>(save);
        Assert.Equal(code, Assert.IsType<PostgresException>(error.InnerException).SqlState);
    }

    private async Task<Guid> CreateAccount(string username)
    {
        await using var scope = fixture.Services.CreateAsyncScope();
        var result = await scope.ServiceProvider.GetRequiredService<IAccountStore>()
            .CreateAsync($"{username}@example.com", username, "zqkvmw7!");
        return Assert.IsType<CreateAccountResult.Created>(result).Id;
    }

    private async Task Create(Guid accountId, string firstName, string lastName)
    {
        await using var scope = fixture.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<IProfileStore>().CreateAsync(accountId, firstName, lastName);
    }

    private async Task<Profile?> Find(Guid accountId)
    {
        await using var scope = fixture.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<ProfilesDbContext>().Profiles
            .SingleOrDefaultAsync(profile => profile.AccountId == accountId);
    }
}
