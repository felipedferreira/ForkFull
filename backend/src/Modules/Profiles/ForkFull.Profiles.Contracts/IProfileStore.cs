namespace ForkFull.Profiles.Contracts;

// How the rest of the app reaches profiles. The database stays inside ForkFull.Profiles.
public interface IProfileStore
{
    // Check the names first: this throws on anything the database refuses, such as a second profile for an account.
    Task CreateAsync(Guid accountId, string firstName, string lastName);
}
