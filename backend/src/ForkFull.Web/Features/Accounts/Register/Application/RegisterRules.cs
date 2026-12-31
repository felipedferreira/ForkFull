using System.Text.RegularExpressions;

namespace ForkFull.Web.Features.Accounts.Register.Application;

// The sign-up screen checks the same rules, in validation.ts. Change both together.
// Password rules are in the Accounts module.
internal static partial class RegisterRules
{
    // The size of the database columns.
    private const int MaxEmailLength = 256;

    private const int MinUsernameLength = 3;

    private const int MaxUsernameLength = 20;

    public static string NormalizeEmail(string? email) => (email ?? "").Trim().ToLowerInvariant();

    // Expects a normalized email. Returns what is wrong, or null when it is acceptable.
    public static string? EmailProblem(string email)
    {
        // Identity also stores a Unicode-normalized copy, which can be longer.
        if (email.Length > MaxEmailLength || email.Normalize().Length > MaxEmailLength)
        {
            return $"Use {MaxEmailLength} characters or fewer.";
        }

        return email.Any(char.IsControl) || !EmailPattern().IsMatch(email)
            ? "Enter an email like name@example.com."
            : null;
    }

    public static string? UsernameProblem(string username) => username switch
    {
        "" => "Choose a username.",
        _ when !UsernameCharacters().IsMatch(username) =>
            "Use lowercase letters, numbers, dots, dashes and underscores only.",
        { Length: > MaxUsernameLength } => $"Use {MaxUsernameLength} characters or fewer.",
        { Length: < MinUsernameLength } => $"Use at least {MinUsernameLength} characters.",
        _ when !char.IsAsciiLetterOrDigit(username[0]) => "Start with a letter or number.",
        _ when !char.IsAsciiLetterOrDigit(username[^1]) => "End with a letter or number.",
        _ when ReservedUsernames.All.Contains(username) => "That username can't be used. Try another.",
        _ => null,
    };

    // A check of the form only, not of whether the address exists.
    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]{2,}\z")]
    private static partial Regex EmailPattern();

    [GeneratedRegex(@"^[a-z0-9._-]+\z")]
    private static partial Regex UsernameCharacters();
}
