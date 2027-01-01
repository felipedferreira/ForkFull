using Microsoft.EntityFrameworkCore;

namespace ForkFull.Profiles.Persistence;

internal sealed class ProfilesDbContext(DbContextOptions<ProfilesDbContext> options) : DbContext(options)
{
    public const string Schema = "profiles";

    public DbSet<Profile> Profiles => Set<Profile>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.HasDefaultSchema(Schema);

        builder.Entity<Profile>(profile =>
        {
            // No foreign key to the account: that table belongs to another module.
            profile.HasKey(row => row.AccountId);
            profile.Property(row => row.AccountId).ValueGeneratedNever();
            // The sign-up limit. PostgreSQL counts characters the same way as the sign-up rules.
            profile.Property(row => row.FirstName).HasMaxLength(50);
            profile.Property(row => row.LastName).HasMaxLength(50);
        });
    }
}
