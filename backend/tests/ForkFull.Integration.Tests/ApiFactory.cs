using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace ForkFull.Integration.Tests;

// Runs the real app in memory, against the given database.
internal sealed class ApiFactory(
    string connectionString,
    string environment = "Production",
    string? documentationEnabled = null)
    : WebApplicationFactory<Program>
{
    // Nothing listens here. For tests that never reach the database, or need it to be unreachable.
    public const string NoDatabase = "Host=127.0.0.1;Port=1;Database=none;Username=none;Password=none;Timeout=2";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment(environment);
        // Not ConfigureAppConfiguration: the Accounts module reads this while the app is still being built.
        builder.UseSetting("ConnectionStrings:ForkFull", connectionString);
        if (documentationEnabled is not null)
        {
            builder.UseSetting("Documentation:Enabled", documentationEnabled);
        }
    }
}
