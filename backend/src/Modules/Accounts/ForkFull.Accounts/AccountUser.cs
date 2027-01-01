using Microsoft.AspNetCore.Identity;

namespace ForkFull.Accounts;

// What signs a cook in: email, username and password. Names and cuisines belong to Profiles.
internal sealed class AccountUser : IdentityUser<Guid>;
