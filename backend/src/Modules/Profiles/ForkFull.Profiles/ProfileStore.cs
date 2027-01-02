using ForkFull.Profiles.Contracts;
using ForkFull.Profiles.Persistence;

namespace ForkFull.Profiles;

internal sealed class ProfileStore(ProfilesDbContext database) : IProfileStore
{
    public async Task CreateAsync(Guid accountId, string firstName, string lastName)
    {
        database.Profiles.Add(new Profile { AccountId = accountId, FirstName = firstName, LastName = lastName });
        await database.SaveChangesAsync();
    }
}
