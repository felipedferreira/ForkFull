namespace ForkFull.Accounts;

internal sealed class AccountsLockoutOptions
{
    public const string Section = "Accounts:Lockout";

    public int MaxFailedAttempts { get; set; } = 3;

    public int DurationMinutes { get; set; } = 5;
}
