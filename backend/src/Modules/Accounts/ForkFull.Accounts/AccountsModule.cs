using ForkFull.Accounts.Contracts;
using ForkFull.Accounts.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace ForkFull.Accounts;

public static class AccountsModule
{
    private const string ConnectionStringName = "ForkFull";

    public static IServiceCollection AddAccountsModule(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString(ConnectionStringName);
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException($"The setting ConnectionStrings:{ConnectionStringName} is missing.");
        }

        services.AddDbContext<AccountsDbContext>(options => options.UseNpgsql(
            connectionString,
            npgsql => npgsql.MigrationsHistoryTable("__EFMigrationsHistory", AccountsDbContext.Schema)));

        services.AddOptions<AccountsLockoutOptions>()
            .Bind(configuration.GetSection(AccountsLockoutOptions.Section))
            .Validate(
                lockout => lockout.MaxFailedAttempts >= 1,
                $"{AccountsLockoutOptions.Section}:{nameof(AccountsLockoutOptions.MaxFailedAttempts)} must be 1 or more.")
            .Validate(
                lockout => lockout.DurationMinutes >= 1,
                $"{AccountsLockoutOptions.Section}:{nameof(AccountsLockoutOptions.DurationMinutes)} must be 1 or more.")
            .ValidateOnStart();

        services.AddIdentityCore<AccountUser>(ConfigureIdentity)
            .AddEntityFrameworkStores<AccountsDbContext>();

        // Runs next to Identity's own password rules. Identity counts a space as a symbol, so it cannot refuse spaces.
        services.AddScoped<IPasswordValidator<AccountUser>, NoWhitespacePasswordValidator>();

        services.AddScoped<IAccountStore, IdentityAccountStore>();

        // OWASP minimum for PBKDF2 with HMAC-SHA512. The Identity default is 100,000.
        services.Configure<PasswordHasherOptions>(hasher => hasher.IterationCount = 210_000);

        services.AddOptions<IdentityOptions>()
            .Configure<IOptions<AccountsLockoutOptions>>((identity, lockout) =>
            {
                identity.Lockout.AllowedForNewUsers = true;
                identity.Lockout.MaxFailedAccessAttempts = lockout.Value.MaxFailedAttempts;
                identity.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(lockout.Value.DurationMinutes);
            });

        return services;
    }

    private static void ConfigureIdentity(IdentityOptions identity)
    {
        identity.User.RequireUniqueEmail = true;
        identity.User.AllowedUserNameCharacters = "abcdefghijklmnopqrstuvwxyz0123456789._-";

        // The sign-up screen checks the same rules, in validation.ts. Change both together.
        identity.Password.RequiredLength = 8;
        identity.Password.RequireDigit = true;
        identity.Password.RequireNonAlphanumeric = true;
        identity.Password.RequireLowercase = false;
        identity.Password.RequireUppercase = false;
        identity.Password.RequiredUniqueChars = 1;
    }
}
