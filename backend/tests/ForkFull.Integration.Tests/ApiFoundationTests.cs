using System.Net;

namespace ForkFull.Integration.Tests;

public class ApiFoundationTests
{
    [Theory]
    [InlineData("Development")]
    [InlineData("Production")]
    public async Task An_unknown_address_returns_a_404_problem(string environment)
    {
        await using var api = new ApiFactory(ApiFactory.NoDatabase, environment);

        var response = await api.CreateClient().GetAsync("/no-such-address");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Theory]
    [InlineData("/scalar")]
    [InlineData("/openapi/v1.json")]
    public async Task The_documentation_is_served_in_Development(string address)
    {
        await using var api = new ApiFactory(ApiFactory.NoDatabase, "Development");

        var response = await api.CreateClient().GetAsync(address);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Theory]
    [InlineData("/scalar")]
    [InlineData("/openapi/v1.json")]
    public async Task The_documentation_is_not_served_in_Production(string address)
    {
        await using var api = new ApiFactory(ApiFactory.NoDatabase, "Production");

        var response = await api.CreateClient().GetAsync(address);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData("/scalar")]
    [InlineData("/openapi/v1.json")]
    public async Task The_documentation_is_served_in_Production_when_enabled(string address)
    {
        await using var api = new ApiFactory(ApiFactory.NoDatabase, "Production", documentationEnabled: "true");

        var response = await api.CreateClient().GetAsync(address);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Theory]
    [InlineData("/scalar")]
    [InlineData("/openapi/v1.json")]
    public async Task The_documentation_can_be_turned_off_in_Development(string address)
    {
        await using var api = new ApiFactory(ApiFactory.NoDatabase, "Development", documentationEnabled: "false");

        var response = await api.CreateClient().GetAsync(address);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
