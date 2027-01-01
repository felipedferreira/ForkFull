using ForkFull.Accounts;
using ForkFull.Accounts.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ForkFull.Integration.Tests.Accounts;

// The tests share one database, so each uses its own email and username.
public sealed class AccountStoreTests(AccountStoreFixture fixture) : IClassFixture<AccountStoreFixture>, IAsyncLifetime
{
    private const string Password = "correct-horse-battery-9";

    private readonly AsyncServiceScope _scope = fixture.Services.CreateAsyncScope();

    private UserManager<AccountUser> Users => _scope.ServiceProvider.GetRequiredService<UserManager<AccountUser>>();

    private AccountsDbContext Database => _scope.ServiceProvider.GetRequiredService<AccountsDbContext>();

    public Task InitializeAsync() => Task.CompletedTask;

    public async Task DisposeAsync() => await _scope.DisposeAsync();

    [Fact]
    public async Task The_migration_creates_the_accounts_schema()
    {
        var tables = await AccountTables(Database);

        Assert.Contains("AspNetUsers", tables);
        Assert.Contains("__EFMigrationsHistory", tables);
    }

    [Fact]
    public async Task Migrating_twice_changes_nothing()
    {
        var before = await AccountTables(Database);

        await Database.Database.MigrateAsync();

        Assert.Equal(before, await AccountTables(Database));
        Assert.Empty(await Database.Database.GetPendingMigrationsAsync());
    }

    [Fact]
    public async Task A_user_can_be_saved()
    {
        var result = await Users.CreateAsync(User("saved@example.com", "cook.one_2-b"), Password);

        Assert.True(result.Succeeded, result.ToString());
        var saved = await Users.FindByEmailAsync("saved@example.com");
        Assert.NotNull(saved?.PasswordHash);
        Assert.DoesNotContain(Password, saved.PasswordHash);
    }

    [Theory]
    [InlineData(null, "Ribeiro", "FirstName")]
    [InlineData("Ana", null, "LastName")]
    public async Task An_account_without_a_name_is_refused(string? firstName, string? lastName, string missing)
    {
        var user = Normalized($"no-{missing}@example.com", $"no-{missing}");
        user.FirstName = firstName!;
        user.LastName = lastName!;
        Database.Users.Add(user);

        var error = await Assert.ThrowsAsync<DbUpdateException>(() => Database.SaveChangesAsync());

        Assert.Contains(missing, $"{error.Message} {error.InnerException?.Message}");
    }

    [Fact]
    public async Task The_same_email_is_refused()
    {
        await CreateUser("cook@example.com", "same-email-1");

        var result = await Users.CreateAsync(User("cook@example.com", "same-email-2"), Password);

        Assert.Equal(["DuplicateEmail"], result.Errors.Select(error => error.Code));
        Assert.Null(await Users.FindByNameAsync("same-email-2"));
    }

    [Fact]
    public async Task The_same_email_in_other_case_is_refused()
    {
        await CreateUser("case@example.com", "other-case-1");

        var result = await Users.CreateAsync(User("CASE@Example.com", "other-case-2"), Password);

        Assert.Equal(["DuplicateEmail"], result.Errors.Select(error => error.Code));
        Assert.Null(await Users.FindByNameAsync("other-case-2"));
    }

    // Skips Identity's own check, as two registrations at the same moment would.
    [Fact]
    public async Task The_database_refuses_a_duplicate_email()
    {
        Database.Users.Add(Normalized("race@example.com", "race-1"));
        await Database.SaveChangesAsync();
        Database.Users.Add(Normalized("race@example.com", "race-2"));

        var error = await Assert.ThrowsAsync<DbUpdateException>(() => Database.SaveChangesAsync());

        Assert.Contains("EmailIndex", error.InnerException?.Message);
    }

    [Fact]
    public async Task A_username_with_capitals_is_refused()
    {
        var result = await Users.CreateAsync(User("capitals@example.com", "CookOne"), Password);

        Assert.Equal(["InvalidUserName"], result.Errors.Select(error => error.Code));
    }

    [Fact]
    public async Task The_third_failed_attempt_locks_the_account()
    {
        var user = await CreateUser("locked@example.com", "locked");

        await Users.AccessFailedAsync(user);
        await Users.AccessFailedAsync(user);
        Assert.False(await Users.IsLockedOutAsync(user));

        await Users.AccessFailedAsync(user);
        Assert.True(await Users.IsLockedOutAsync(user));
        var left = await Users.GetLockoutEndDateAsync(user) - DateTimeOffset.UtcNow;
        Assert.InRange(left!.Value, TimeSpan.FromMinutes(4), TimeSpan.FromMinutes(5));
    }

    private static AccountUser User(string email, string username) =>
        new() { FirstName = "Ana", LastName = "Ribeiro", Email = email, UserName = username };

    private static AccountUser Normalized(string email, string username)
    {
        var user = User(email, username);
        user.NormalizedEmail = email.ToUpperInvariant();
        user.NormalizedUserName = username.ToUpperInvariant();
        return user;
    }

    private async Task<AccountUser> CreateUser(string email, string username)
    {
        var user = User(email, username);
        var result = await Users.CreateAsync(user, Password);
        Assert.True(result.Succeeded, result.ToString());
        return user;
    }

    private static Task<List<string>> AccountTables(AccountsDbContext database) =>
        database.Database
            .SqlQuery<string>($"SELECT table_name::text AS \"Value\" FROM information_schema.tables WHERE table_schema = 'accounts' ORDER BY table_name")
            .ToListAsync();
}
