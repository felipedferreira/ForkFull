using ForkFull.Accounts;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace ForkFull.Unit.Tests.Accounts;

internal static class AccountsServices
{
    // The module's services with these settings. The connection string is never used to connect.
    public static ServiceProvider Build(params (string Key, string Value)[] settings)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection([new("ConnectionStrings:ForkFull", "Host=unused")])
            .AddInMemoryCollection(settings.Select(setting => KeyValuePair.Create(setting.Key, (string?)setting.Value)))
            .Build();

        return new ServiceCollection()
            .AddLogging()
            .AddAccountsModule(configuration)
            .BuildServiceProvider();
    }
}
