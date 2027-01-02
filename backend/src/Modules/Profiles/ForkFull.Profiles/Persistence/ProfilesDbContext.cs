using Microsoft.EntityFrameworkCore;

namespace ForkFull.Profiles.Persistence;

internal sealed class ProfilesDbContext(DbContextOptions<ProfilesDbContext> options) : DbContext(options)
{
    public DbSet<Profile> Profiles => Set<Profile>();

    protected override void OnModelCreating(ModelBuilder builder) => Configure(builder);

    // ForkFull.Database uses this too, to create the table.
    public static void Configure(ModelBuilder builder) =>
        builder.Entity<Profile>(profile =>
        {
            // The schema is named here, not as the default, because ForkFull.Database holds every module's tables.
            profile.ToTable("Profiles", "profiles");

            profile.HasKey(row => row.Id);
            // One profile per account. ForkFullDbContext adds the foreign key, because this module cannot see accounts.
            profile.HasIndex(row => row.AccountId).IsUnique();
            // The sign-up limit. PostgreSQL counts characters the same way as the sign-up rules.
            profile.Property(row => row.FirstName).HasMaxLength(50);
            profile.Property(row => row.LastName).HasMaxLength(50);
        });
}
