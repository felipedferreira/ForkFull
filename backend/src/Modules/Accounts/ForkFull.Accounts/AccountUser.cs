using Microsoft.AspNetCore.Identity;

namespace ForkFull.Accounts;

// What every cook gives at sign-up: first and last name, email, username and password.
// Optional details, such as cuisines, belong to Profiles.
internal sealed class AccountUser : IdentityUser<Guid>
{
    // Null until set, so an account without a name is refused instead of saved with a blank one.
    public string FirstName { get; set; } = null!;

    public string LastName { get; set; } = null!;
}
