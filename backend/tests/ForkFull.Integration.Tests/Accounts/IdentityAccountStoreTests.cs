using ForkFull.Accounts;
using ForkFull.Accounts.Contracts;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace ForkFull.Integration.Tests.Accounts;

// The tests share one database, so each uses its own email and username.
public sealed class IdentityAccountStoreTests(AccountStoreFixture fixture) : IClassFixture<AccountStoreFixture>
{
    private const string Password = "zqkvmw7!";

    [Fact]
    public async Task A_new_account_is_created_and_can_be_found()
    {
        var created = Assert.IsType<CreateAccountResult.Created>(await Create("new@example.com", "new.cook"));

        await using var scope = fixture.Services.CreateAsyncScope();
        var saved = await scope.ServiceProvider.GetRequiredService<UserManager<AccountUser>>().FindByEmailAsync("new@example.com");
        Assert.Equal(created.Id, saved?.Id);
        Assert.Equal("new.cook", saved?.UserName);
        Assert.Equal("Ana", saved?.FirstName);
        Assert.Equal("Ribeiro", saved?.LastName);
    }

    [Fact]
    public async Task An_email_used_in_other_letter_case_is_taken()
    {
        await Create("taken@example.com", "taken-email-1");

        Assert.IsType<CreateAccountResult.EmailTaken>(await Create("TAKEN@example.com", "taken-email-2"));
    }

    [Fact]
    public async Task A_used_username_is_taken()
    {
        await Create("taken-name-1@example.com", "taken-name");

        Assert.IsType<CreateAccountResult.UsernameTaken>(await Create("taken-name-2@example.com", "taken-name"));
    }

    [Fact]
    public async Task The_email_is_reported_when_both_are_taken()
    {
        await Create("both@example.com", "both");

        Assert.IsType<CreateAccountResult.EmailTaken>(await Create("both@example.com", "both"));
    }

    // Without Identity's own check, only the database refuses, as with two registrations at the same moment.
    [Fact]
    public async Task An_email_refused_by_the_database_is_taken()
    {
        await Create("race@example.com", "race-email-1");

        Assert.IsType<CreateAccountResult.EmailTaken>(await Create("race@example.com", "race-email-2", identityChecks: false));
    }

    [Fact]
    public async Task A_username_refused_by_the_database_is_taken()
    {
        await Create("race-name-1@example.com", "race-name");

        Assert.IsType<CreateAccountResult.UsernameTaken>(await Create("race-name-2@example.com", "race-name", identityChecks: false));
    }

    private async Task<CreateAccountResult> Create(string email, string username, bool identityChecks = true)
    {
        await using var scope = fixture.Services.CreateAsyncScope();
        if (!identityChecks)
        {
            scope.ServiceProvider.GetRequiredService<UserManager<AccountUser>>().UserValidators.Clear();
        }

        return await scope.ServiceProvider.GetRequiredService<IAccountStore>().CreateAsync(
            firstName: "Ana", lastName: "Ribeiro", email, username, Password);
    }
}
