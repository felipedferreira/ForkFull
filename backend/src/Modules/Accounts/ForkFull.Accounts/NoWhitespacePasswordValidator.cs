using Microsoft.AspNetCore.Identity;

namespace ForkFull.Accounts;

// Identity's own rules count a space as a symbol, so they cannot refuse spaces. This refuses any whitespace, and
// reports a missing symbol when whitespace hid it from Identity.
// The sign-up screen checks the same rule, in validation.ts. Change both together.
internal sealed class NoWhitespacePasswordValidator : IPasswordValidator<AccountUser>
{
    public Task<IdentityResult> ValidateAsync(UserManager<AccountUser> manager, AccountUser user, string? password)
    {
        if (password is null || !password.Any(char.IsWhiteSpace))
        {
            return Task.FromResult(IdentityResult.Success);
        }

        var errors = new List<IdentityError>
        {
            new() { Code = "PasswordContainsWhitespace", Description = "Passwords must not contain spaces." },
        };

        if (password.All(character => char.IsWhiteSpace(character) || char.IsAsciiLetterOrDigit(character)))
        {
            errors.Add(manager.ErrorDescriber.PasswordRequiresNonAlphanumeric());
        }

        return Task.FromResult(IdentityResult.Failed([.. errors]));
    }
}
