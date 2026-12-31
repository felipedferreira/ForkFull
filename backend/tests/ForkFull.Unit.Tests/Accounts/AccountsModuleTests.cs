using ForkFull.Accounts;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace ForkFull.Unit.Tests.Accounts;

public class AccountsModuleTests
{
    [Fact]
    public void Lockout_defaults_to_3_attempts_and_5_minutes()
    {
        var lockout = Identity().Lockout;

        Assert.Equal(3, lockout.MaxFailedAccessAttempts);
        Assert.Equal(TimeSpan.FromMinutes(5), lockout.DefaultLockoutTimeSpan);
        Assert.True(lockout.AllowedForNewUsers);
    }

    [Fact]
    public void Lockout_reads_configuration()
    {
        var lockout = Identity(("Accounts:Lockout:MaxFailedAttempts", "4"), ("Accounts:Lockout:DurationMinutes", "10")).Lockout;

        Assert.Equal(4, lockout.MaxFailedAccessAttempts);
        Assert.Equal(TimeSpan.FromMinutes(10), lockout.DefaultLockoutTimeSpan);
    }

    [Fact]
    public void A_missing_lockout_value_falls_back_on_its_own()
    {
        var lockout = Identity(("Accounts:Lockout:MaxFailedAttempts", "4")).Lockout;

        Assert.Equal(4, lockout.MaxFailedAccessAttempts);
        Assert.Equal(TimeSpan.FromMinutes(5), lockout.DefaultLockoutTimeSpan);
    }

    [Theory]
    [InlineData("MaxFailedAttempts", "0")]
    [InlineData("MaxFailedAttempts", "-1")]
    [InlineData("DurationMinutes", "0")]
    [InlineData("DurationMinutes", "-1")]
    public void A_lockout_value_below_1_stops_startup(string name, string value)
    {
        var error = Assert.Throws<OptionsValidationException>(() => Start(($"Accounts:Lockout:{name}", value)));

        Assert.Contains(name, error.Message);
    }

    [Theory]
    [InlineData("MaxFailedAttempts")]
    [InlineData("DurationMinutes")]
    public void A_lockout_value_that_is_not_a_number_stops_startup(string name)
    {
        var error = Assert.Throws<InvalidOperationException>(() => Start(($"Accounts:Lockout:{name}", "abc")));

        Assert.Contains(name, error.Message);
    }

    [Fact]
    public void Passwords_are_hashed_with_210000_iterations()
    {
        using var services = AccountsServices.Build();

        Assert.Equal(210_000, services.GetRequiredService<IOptions<PasswordHasherOptions>>().Value.IterationCount);
    }

    [Fact]
    public void User_options_match_the_username_and_email_rules()
    {
        var user = Identity().User;

        Assert.Equal("abcdefghijklmnopqrstuvwxyz0123456789._-", user.AllowedUserNameCharacters);
        Assert.True(user.RequireUniqueEmail);
    }

    [Fact]
    public void A_missing_connection_string_is_reported_by_name()
    {
        var error = Assert.Throws<InvalidOperationException>(() =>
            new ServiceCollection().AddAccountsModule(new ConfigurationBuilder().Build()));

        Assert.Contains("ConnectionStrings:ForkFull", error.Message);
    }

    [Fact]
    public void Only_the_module_class_and_the_account_store_interface_are_public() =>
        Assert.Equal(
            [
                "AccountsModule",
                "CreateAccountResult",
                "CreateAccountResult+Created",
                "CreateAccountResult+EmailTaken",
                "CreateAccountResult+UsernameTaken",
                "IAccountStore",
            ],
            typeof(AccountsModule).Assembly.GetExportedTypes()
                .Select(type => type.FullName!["ForkFull.Accounts.".Length..])
                .Order(StringComparer.Ordinal));

    private static IdentityOptions Identity(params (string Key, string Value)[] settings)
    {
        using var services = AccountsServices.Build(settings);
        return services.GetRequiredService<IOptions<IdentityOptions>>().Value;
    }

    // Runs the checks the host runs when the app starts.
    private static void Start(params (string Key, string Value)[] settings)
    {
        using var services = AccountsServices.Build(settings);
        services.GetRequiredService<IStartupValidator>().Validate();
    }
}
