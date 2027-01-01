using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace ForkFull.Accounts.Persistence;

internal sealed class AccountsDbContext(DbContextOptions<AccountsDbContext> options)
    : IdentityUserContext<AccountUser, Guid>(options)
{
    public const string Schema = "accounts";

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.HasDefaultSchema(Schema);

        // Two-factor sign-in uses email only, so phone numbers are not stored.
        builder.Entity<AccountUser>()
            .Ignore(nameof(AccountUser.PhoneNumber))
            .Ignore(nameof(AccountUser.PhoneNumberConfirmed));

        // The sign-up limit. PostgreSQL counts characters the same way as the sign-up rules.
        builder.Entity<AccountUser>().Property(user => user.FirstName).HasMaxLength(50);
        builder.Entity<AccountUser>().Property(user => user.LastName).HasMaxLength(50);

        // Identity checks for a taken email first, but two registrations at the same moment both pass that check.
        builder.Entity<AccountUser>()
            .HasIndex(user => user.NormalizedEmail)
            .HasDatabaseName("EmailIndex")
            .IsUnique();
    }
}
