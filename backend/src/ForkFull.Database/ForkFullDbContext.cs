using ForkFull.Accounts;
using ForkFull.Accounts.Persistence;
using ForkFull.Profiles;
using ForkFull.Profiles.Persistence;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace ForkFull.Database;

// Every module's tables, so that one set of migrations creates them all. For migrations only:
// features reach data through the modules, and each module uses its own context.
internal sealed class ForkFullDbContext(DbContextOptions<ForkFullDbContext> options)
    : IdentityUserContext<AccountUser, Guid>(options)
{
    protected override void OnModelCreating(ModelBuilder builder)
    {
        // Identity's tables, which AccountsDbContext gets the same way.
        base.OnModelCreating(builder);

        AccountsDbContext.Configure(builder);
        ProfilesDbContext.Configure(builder);

        // Links between modules go here, the only place that sees them all.
        // One to one: an account has at most one profile, which is deleted with it.
        builder.Entity<Profile>()
            .HasOne<AccountUser>()
            .WithOne()
            .HasForeignKey<Profile>(profile => profile.AccountId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
