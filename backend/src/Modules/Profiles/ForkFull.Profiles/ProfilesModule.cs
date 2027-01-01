using ForkFull.Profiles.Contracts;
using ForkFull.Profiles.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace ForkFull.Profiles;

public static class ProfilesModule
{
    private const string ConnectionStringName = "ForkFull";

    public static IServiceCollection AddProfilesModule(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString(ConnectionStringName);
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException($"The setting ConnectionStrings:{ConnectionStringName} is missing.");
        }

        services.AddDbContext<ProfilesDbContext>(options => options.UseNpgsql(
            connectionString,
            npgsql => npgsql.MigrationsHistoryTable("__EFMigrationsHistory", ProfilesDbContext.Schema)));

        services.AddScoped<IProfileStore, ProfileStore>();

        return services;
    }
}
