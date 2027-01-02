namespace ForkFull.Profiles;

// What other cooks see. What signs a cook in belongs to Accounts.
internal sealed class Profile
{
    // Filled in by Entity Framework when the profile is added.
    public Guid Id { get; init; }

    // The account this profile belongs to. Unique, so an account cannot have two profiles.
    public required Guid AccountId { get; init; }

    public required string FirstName { get; set; }

    public required string LastName { get; set; }
}
