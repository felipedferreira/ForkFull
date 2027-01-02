using ForkFull.Profiles;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace ForkFull.Unit.Tests.Profiles;

public class ProfilesModuleTests
{
    [Fact]
    public void A_missing_connection_string_is_reported_by_name()
    {
        var error = Assert.Throws<InvalidOperationException>(() =>
            new ServiceCollection().AddProfilesModule(new ConfigurationBuilder().Build()));

        Assert.Contains("ConnectionStrings:ForkFull", error.Message);
    }

    [Fact]
    public void Only_the_module_class_is_public() =>
        Assert.Equal([typeof(ProfilesModule)], typeof(ProfilesModule).Assembly.GetExportedTypes());
}
