using ForkFull.Accounts;
using ForkFull.Accounts.Contracts;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace ForkFull.Unit.Tests.Accounts;

public class PasswordRulesTests
{
    // Each password breaks one rule only, so the code shows which rule refused it.
    [Theory]
    [InlineData("zqkv7m!", "PasswordTooShort")]
    [InlineData("zqkvmwp!", "PasswordRequiresDigit")]
    [InlineData("zqkvmwp7", "PasswordRequiresNonAlphanumeric")]
    public async Task Each_rule_refuses_on_its_own(string password, string code) =>
        Assert.Equal([code], await ErrorCodes(password));

    [Theory]
    [InlineData("zqkvmw7!")] // exactly 8 characters, no uppercase letter
    [InlineData("ZQKVMW7!")] // no lowercase letter
    [InlineData("7!7!7!7!")] // few different characters
    public async Task Passwords_that_meet_every_rule_are_accepted(string password) =>
        Assert.Empty(await ErrorCodes(password));

    // A space is not a symbol, and no whitespace is allowed at all.
    [Theory]
    [InlineData("correct horse battery 9")] // spaces between words
    [InlineData("zqkvmw7! ")] // a trailing space
    [InlineData("zqkvmw 7")] // a space is the only symbol
    [InlineData("zqkvmw\t7!")] // a tab
    public async Task A_password_with_whitespace_is_refused(string password) =>
        Assert.Contains("PasswordContainsWhitespace", await ErrorCodes(password));

    // Identity counts a space as a symbol, so its own rule does not report these.
    [Theory]
    [InlineData("zqkvmw 7")]
    [InlineData("correct horse battery 9")]
    public async Task A_space_does_not_hide_a_missing_symbol(string password) =>
        Assert.Equal(["PasswordContainsWhitespace", "PasswordRequiresNonAlphanumeric"], (await ErrorCodes(password)).Order());

    [Fact]
    public async Task A_password_with_a_space_and_a_symbol_breaks_one_rule() =>
        Assert.Equal(["PasswordContainsWhitespace"], await ErrorCodes("zqkvmw 7!"));

    [Fact]
    public async Task The_account_store_reports_every_broken_rule()
    {
        var problems = await PasswordProblems("abc");

        Assert.Equal(3, problems.Count);
        Assert.Contains(problems, problem => problem.Contains("at least 8 characters"));
        Assert.Contains(problems, problem => problem.Contains("digit"));
        Assert.Contains(problems, problem => problem.Contains("non alphanumeric"));
    }

    [Fact]
    public async Task The_account_store_reports_nothing_for_a_good_password() =>
        Assert.Empty(await PasswordProblems("zqkvmw7!"));

    private static async Task<IReadOnlyList<string>> PasswordProblems(string password)
    {
        await using var services = AccountsServices.Build();
        await using var scope = services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<IAccountStore>().CheckPasswordAsync(password);
    }

    private static async Task<string[]> ErrorCodes(string password)
    {
        await using var services = AccountsServices.Build();
        await using var scope = services.CreateAsyncScope();
        var manager = scope.ServiceProvider.GetRequiredService<UserManager<AccountUser>>();

        var codes = new List<string>();
        foreach (var validator in manager.PasswordValidators)
        {
            var result = await validator.ValidateAsync(manager, new AccountUser(), password);
            codes.AddRange(result.Errors.Select(error => error.Code));
        }

        return [.. codes];
    }
}
