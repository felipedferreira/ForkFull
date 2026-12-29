using Microsoft.AspNetCore.Identity;

namespace ForkFull.Accounts.Passwords;

// Refuses the passwords in common-passwords.txt, in any letter case.
internal sealed class CommonPasswordValidator : IPasswordValidator<AccountUser>
{
    private const string ListName = "common-passwords.txt";

    private static readonly HashSet<string> CommonPasswords = ReadList();

    private static readonly IdentityError CommonPassword = new()
    {
        Code = "CommonPassword",
        Description = "That password is easy to guess. Try random words with a number and a symbol.",
    };

    public Task<IdentityResult> ValidateAsync(UserManager<AccountUser> manager, AccountUser user, string? password) =>
        Task.FromResult(password is not null && CommonPasswords.Contains(password)
            ? IdentityResult.Failed(CommonPassword)
            : IdentityResult.Success);

    private static HashSet<string> ReadList()
    {
        using var stream = typeof(CommonPasswordValidator).Assembly.GetManifestResourceStream(ListName)
            ?? throw new InvalidOperationException($"The embedded file {ListName} is missing.");
        using var reader = new StreamReader(stream);

        var passwords = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        while (reader.ReadLine() is { } line)
        {
            if (line.Length > 0) passwords.Add(line);
        }

        return passwords;
    }
}
