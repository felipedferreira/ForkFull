using ForkFull.Accounts.Contracts;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace ForkFull.Accounts;

internal sealed class IdentityAccountStore(UserManager<AccountUser> users) : IAccountStore
{
    public async Task<IReadOnlyList<string>> CheckPasswordAsync(string password)
    {
        var problems = new List<string>();
        foreach (var validator in users.PasswordValidators)
        {
            var result = await validator.ValidateAsync(users, new AccountUser(), password);
            problems.AddRange(result.Errors.Select(error => error.Description));
        }

        return problems;
    }

    public async Task<CreateAccountResult> CreateAsync(
        string firstName, string lastName, string email, string username, string password)
    {
        var user = new AccountUser { FirstName = firstName, LastName = lastName, Email = email, UserName = username };

        IdentityResult result;
        try
        {
            result = await users.CreateAsync(user, password);
        }
        // Two registrations at the same moment both pass Identity's check. The database then refuses one.
        catch (DbUpdateException error) when (TakenIn(error) is not null)
        {
            return TakenIn(error)!;
        }

        if (result.Succeeded)
        {
            return new CreateAccountResult.Created(user.Id);
        }

        var codes = result.Errors.Select(error => error.Code).ToArray();
        if (codes.Contains(nameof(IdentityErrorDescriber.DuplicateEmail)))
        {
            return new CreateAccountResult.EmailTaken();
        }

        if (codes.Contains(nameof(IdentityErrorDescriber.DuplicateUserName)))
        {
            return new CreateAccountResult.UsernameTaken();
        }

        // Codes only: the descriptions can hold the email.
        throw new InvalidOperationException($"Identity refused the account: {string.Join(", ", codes)}.");
    }

    // Which unique index refused the account, or null when the failure was something else.
    private static CreateAccountResult? TakenIn(DbUpdateException error) =>
        error.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation } refusal
            ? refusal.ConstraintName switch
            {
                "EmailIndex" => new CreateAccountResult.EmailTaken(),
                "UserNameIndex" => new CreateAccountResult.UsernameTaken(),
                _ => null,
            }
            : null;
}
