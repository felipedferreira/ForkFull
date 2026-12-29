using ForkFull.Accounts;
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
    [InlineData("p@ssw0rd", "CommonPassword")]
    [InlineData("P@SSW0RD", "CommonPassword")]
    public async Task Each_rule_refuses_on_its_own(string password, string code) =>
        Assert.Equal([code], await ErrorCodes(password));

    [Theory]
    [InlineData("zqkvmw7!")] // exactly 8 characters, no uppercase letter
    [InlineData("ZQKVMW7!")] // no lowercase letter
    [InlineData("7!7!7!7!")] // few different characters
    [InlineData("correct horse battery 9")] // a space is a symbol
    public async Task Passwords_that_meet_every_rule_are_accepted(string password) =>
        Assert.Empty(await ErrorCodes(password));

    // Every entry the sign-up screen refuses (COMMON_PASSWORDS in validation.ts), and one in capitals.
    [Theory]
    [InlineData("password")]
    [InlineData("12345678")]
    [InlineData("123456789")]
    [InlineData("qwertyui")]
    [InlineData("iloveyou")]
    [InlineData("password1")]
    [InlineData("11111111")]
    [InlineData("p@ssw0rd")]
    [InlineData("PASSWORD1")]
    public async Task Common_passwords_are_refused(string password) =>
        Assert.Contains("CommonPassword", await ErrorCodes(password));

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
