using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace ForkFull.Database;

// Applies pending migrations, then stops. "dotnet ef" also starts here, but only as far as Build().
// Not top-level statements: their Program class would clash with the API's in the integration tests.
internal static class Migrator
{
    private static async Task Main(string[] args)
    {
        var builder = Host.CreateApplicationBuilder(new HostApplicationBuilderSettings
        {
            Args = args,
            // Finds the settings file next to the program, whichever folder it is started from.
            ContentRootPath = AppContext.BaseDirectory,
        });

        var connectionString = builder.Configuration.GetConnectionString("ForkFull");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("The setting ConnectionStrings:ForkFull is missing.");
        }

        builder.Services.AddDbContext<ForkFullDbContext>(options => options.UseNpgsql(connectionString));

        using var host = builder.Build();
        await using var scope = host.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<ForkFullDbContext>().Database.MigrateAsync();
    }
}
