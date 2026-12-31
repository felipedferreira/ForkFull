using Microsoft.AspNetCore.Identity;

namespace ForkFull.Accounts;

// Identity's own rules count a space as a symbol, so they cannot refuse spaces. This refuses any whitespace.
// The sign-up screen checks the same rule, in validation.ts. Change both together.
internal sealed class NoWhitespacePasswordValidator : IPasswordValidator<AccountUser>
{
    public Task<IdentityResult> ValidateAsync(UserManager<AccountUser> manager, AccountUser user, string? password) =>
        password is not null && password.Any(char.IsWhiteSpace)
            ? Task.FromResult(IdentityResult.Failed(new IdentityError
            {
                Code = "PasswordContainsWhitespace",
                Description = "Passwords must not contain spaces.",
            }))
            : Task.FromResult(IdentityResult.Success);
}
