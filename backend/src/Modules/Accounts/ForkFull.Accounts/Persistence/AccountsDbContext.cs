using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace ForkFull.Accounts.Persistence;

internal sealed class AccountsDbContext(DbContextOptions<AccountsDbContext> options)
    : IdentityUserContext<AccountUser, Guid>(options)
{
    private const string Schema = "accounts";

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        Configure(builder);
    }

    // ForkFull.Database uses this too, to create the tables. Expects Identity's own configuration first.
    public static void Configure(ModelBuilder builder)
    {
        // Named on each table, not as the default schema, because ForkFull.Database holds every module's tables.
        builder.Entity<AccountUser>().ToTable("AspNetUsers", Schema);
        builder.Entity<IdentityUserClaim<Guid>>().ToTable("AspNetUserClaims", Schema);
        builder.Entity<IdentityUserLogin<Guid>>().ToTable("AspNetUserLogins", Schema);
        builder.Entity<IdentityUserToken<Guid>>().ToTable("AspNetUserTokens", Schema);

        // Two-factor sign-in uses email only, so phone numbers are not stored.
        builder.Entity<AccountUser>()
            .Ignore(nameof(AccountUser.PhoneNumber))
            .Ignore(nameof(AccountUser.PhoneNumberConfirmed));

        // Identity checks for a taken email first, but two registrations at the same moment both pass that check.
        builder.Entity<AccountUser>()
            .HasIndex(user => user.NormalizedEmail)
            .HasDatabaseName("EmailIndex")
            .IsUnique();
    }
}
