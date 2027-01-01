namespace ForkFull.Profiles;

// What other cooks see. What signs a cook in belongs to Accounts.
internal sealed class Profile
{
    // The account's id, and the key here too, so an account cannot have two profiles.
    public required Guid AccountId { get; init; }

    public required string FirstName { get; set; }

    public required string LastName { get; set; }
}
