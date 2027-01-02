using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using ForkFull.Accounts;
using ForkFull.Profiles;
using ForkFull.Profiles.Contracts;
using ForkFull.Profiles.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Logging;

namespace ForkFull.Integration.Tests.Accounts;

// The tests share one database, so each uses its own email and username.
public sealed class RegisterTests(DatabaseFixture fixture) : IClassFixture<DatabaseFixture>, IAsyncLifetime
{
    private const string Password = "zqkvmw7!";

    private readonly ApiFactory _api = new(fixture.ConnectionString);

    public Task InitializeAsync() => Task.CompletedTask;

    public async Task DisposeAsync() => await _api.DisposeAsync();

    [Fact]
    public async Task A_valid_registration_saves_the_account_and_its_profile()
    {
        var response = await Register(" New@Example.com ", "new.cook", firstName: " Ana ", lastName: "Ribeiro");

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.False(response.Headers.Contains("Set-Cookie"));
        var body = await Json(response);
        Assert.Equal(["id", "username"], body.EnumerateObject().Select(property => property.Name));
        Assert.Equal("new.cook", body.GetProperty("username").GetString());

        var saved = await Find("new@example.com");
        Assert.Equal(body.GetProperty("id").GetGuid(), saved?.Id);
        Assert.Equal("new@example.com", saved?.Email);
        Assert.DoesNotContain(Password, saved?.PasswordHash);

        var profile = await FindProfile("new@example.com");
        Assert.Equal("Ana", profile?.FirstName);
        Assert.Equal("Ribeiro", profile?.LastName);
    }

    [Fact]
    public async Task Every_invalid_field_is_reported_and_nothing_is_saved()
    {
        var response = await Register("invalid@example", "admin", "abc", firstName: " ", lastName: new string('a', 51));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var errors = (await Problem(response)).GetProperty("errors");
        Assert.Equal("Enter your first name.", errors.GetProperty("firstName")[0].GetString());
        Assert.Equal("Use 50 characters or fewer.", errors.GetProperty("lastName")[0].GetString());
        Assert.Equal(1, errors.GetProperty("email").GetArrayLength());
        Assert.Equal(1, errors.GetProperty("username").GetArrayLength());
        Assert.Equal(3, errors.GetProperty("password").GetArrayLength());
        Assert.Null(await Find("invalid@example"));
    }

    [Fact]
    public async Task A_password_with_a_space_is_refused_and_nothing_is_saved()
    {
        var response = await Register("spaced@example.com", "spaced.cook", "correct horse battery 9");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var messages = (await Problem(response)).GetProperty("errors").GetProperty("password");
        Assert.Contains("Passwords must not contain spaces.", messages.EnumerateArray().Select(message => message.GetString()));
        Assert.Null(await Find("spaced@example.com"));
    }

    [Fact]
    public async Task An_email_too_long_for_the_database_once_normalized_is_refused()
    {
        var response = await Register(new string('\u0958', 200) + "@example.com", "long.email");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(1, (await Problem(response)).GetProperty("errors").GetProperty("email").GetArrayLength());
    }

    // Each of these is one character for the cook and for PostgreSQL, and two in a C# string.
    [Fact]
    public async Task A_name_of_50_characters_in_any_alphabet_is_saved()
    {
        var name = string.Concat(Enumerable.Repeat("\U00020BB7", 50));

        var response = await Register("long-name@example.com", "long-name", firstName: name, lastName: name);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Equal(name, (await FindProfile("long-name@example.com"))?.FirstName);
    }

    [Fact]
    public async Task Missing_fields_are_reported()
    {
        var response = await _api.CreateClient().PostAsJsonAsync("/api/accounts", new { });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var errors = (await Problem(response)).GetProperty("errors");
        Assert.Equal(["email", "firstName", "lastName", "password", "username"], errors.EnumerateObject().Select(error => error.Name).Order());
    }

    [Theory]
    [InlineData("Development")]
    [InlineData("Production")]
    public async Task Malformed_json_returns_a_400_problem(string environment)
    {
        await using var api = new ApiFactory(ApiFactory.NoDatabase, environment);

        var response = await api.CreateClient().PostAsync(
            "/api/accounts", new StringContent("{ not json", Encoding.UTF8, "application/json"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        await Problem(response);
    }

    [Fact]
    public async Task A_taken_email_is_refused_in_any_letter_case()
    {
        await Register("taken@example.com", "taken-email-1");

        await AssertTaken("email-taken", await Register("TAKEN@example.com", "taken-email-2"));
    }

    [Fact]
    public async Task A_taken_username_is_refused()
    {
        await Register("taken-name-1@example.com", "taken-name");

        await AssertTaken("username-taken", await Register("taken-name-2@example.com", "taken-name"));
        Assert.Null(await Find("taken-name-2@example.com"));
    }

    [Fact]
    public async Task The_email_is_reported_when_both_are_taken()
    {
        await Register("both@example.com", "both");

        await AssertTaken("email-taken", await Register("both@example.com", "both"));
    }

    // Ten rounds, because the timing decides whether Identity or the database refuses.
    [Theory]
    [InlineData("email-taken")]
    [InlineData("username-taken")]
    public async Task Only_one_of_two_registrations_at_the_same_moment_succeeds(string code)
    {
        var sameEmail = code == "email-taken";
        for (var round = 0; round < 10; round++)
        {
            var responses = await Task.WhenAll(
                Register($"{code}-{round}@example.com", $"{code[..5]}-{round}"),
                sameEmail
                    ? Register($"{code}-{round}@example.com", $"{code[..5]}-{round}-b")
                    : Register($"{code}-{round}-b@example.com", $"{code[..5]}-{round}"));

            Assert.Single(responses, response => response.StatusCode == HttpStatusCode.Created);
            await AssertTaken(code, Assert.Single(responses, response => response.StatusCode != HttpStatusCode.Created));
        }
    }

    // A known gap, not the goal: the two saves are separate until they become one unit of work. Change this test then.
    [Fact]
    public async Task An_account_is_kept_without_a_profile_when_its_profile_cannot_be_saved()
    {
        var failing = new FailingProfileStore();
        await using var api = _api.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
            services.Replace(ServiceDescriptor.Scoped<IProfileStore>(_ => failing))));

        var response = await Register("no-profile@example.com", "no-profile", client: api.CreateClient());

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.NotEqual(Guid.Empty, failing.AccountId);
        Assert.Equal(failing.AccountId, (await Find("no-profile@example.com"))?.Id);
        Assert.Null(await FindProfile("no-profile@example.com"));

        // The email is used up, so the cook cannot try again with it.
        await AssertTaken("email-taken", await Register("no-profile@example.com", "no-profile"));
    }

    [Fact]
    public async Task An_unreachable_database_returns_a_500_problem_without_details()
    {
        await using var api = new ApiFactory(ApiFactory.NoDatabase);

        var response = await api.CreateClient().PostAsJsonAsync(
            "/api/accounts", new { firstName = "Ana", lastName = "Ribeiro", email = "cook@example.com", username = "cook.one", password = Password });

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        await Problem(response);
        var text = await response.Content.ReadAsStringAsync();
        Assert.DoesNotContain("Exception", text);
        Assert.DoesNotContain("127.0.0.1", text);
    }

    [Fact]
    public async Task The_names_email_and_password_are_never_logged_and_the_password_is_never_returned()
    {
        var logs = new LogCapture();
        await using var api = _api.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
            services.AddLogging(logging => logging.SetMinimumLevel(LogLevel.Trace).AddFilter<LogCapture>(null, LogLevel.Trace).AddProvider(logs))));
        const string secret = "private-password-7!";

        var answers = new List<HttpResponseMessage>
        {
            await Register("private@example.com", "private", secret, api.CreateClient(), "PrivateFirst", "PrivateLast"),
            await Register("private@example.com", "private-2", secret, api.CreateClient(), "PrivateFirst", "PrivateLast"),
            await Register("private@example.com", "admin", "private-password", api.CreateClient(), "PrivateFirst", "PrivateLast"),
        };
        // Refused by the database, which logs an error.
        answers.AddRange(await Task.WhenAll(Enumerable.Range(0, 4).Select(number =>
            Register("private-race@example.com", $"private-race-{number}", secret, api.CreateClient(), "PrivateFirst", "PrivateLast"))));

        Assert.Equal(
            [HttpStatusCode.Created, HttpStatusCode.Conflict, HttpStatusCode.BadRequest],
            answers.Take(3).Select(answer => answer.StatusCode));
        foreach (var answer in answers)
        {
            Assert.DoesNotContain("private-password", await answer.Content.ReadAsStringAsync());
        }

        Assert.Contains("registered.", logs.Text);
        Assert.DoesNotContain("private-password", logs.Text);
        Assert.DoesNotContain("PrivateFirst", logs.Text);
        Assert.DoesNotContain("PrivateLast", logs.Text);
        Assert.DoesNotContain("@example.com", logs.Text, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task The_api_description_covers_registration()
    {
        await using var api = new ApiFactory(ApiFactory.NoDatabase, "Development");

        var document = await api.CreateClient().GetFromJsonAsync<JsonElement>("/openapi/v1.json");

        var register = document.GetProperty("paths").GetProperty("/api/accounts").GetProperty("post");
        Assert.Equal(["201", "400", "409"], register.GetProperty("responses").EnumerateObject().Select(answer => answer.Name).Order());
        var schema = register.GetProperty("requestBody").GetProperty("content").GetProperty("application/json").GetProperty("schema");
        var name = schema.GetProperty("$ref").GetString()!.Split('/')[^1];
        var fields = document.GetProperty("components").GetProperty("schemas").GetProperty(name).GetProperty("required");
        Assert.Equal(["email", "firstName", "lastName", "password", "username"], fields.EnumerateArray().Select(field => field.GetString()).Order());
    }

    private Task<HttpResponseMessage> Register(
        string email, string username, string password = Password, HttpClient? client = null,
        string firstName = "Ana", string lastName = "Ribeiro") =>
        (client ?? _api.CreateClient()).PostAsJsonAsync("/api/accounts", new { firstName, lastName, email, username, password });

    private async Task<AccountUser?> Find(string email)
    {
        await using var scope = fixture.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<UserManager<AccountUser>>().FindByEmailAsync(email);
    }

    private async Task<Profile?> FindProfile(string email)
    {
        var account = await Find(email);
        Assert.NotNull(account);
        await using var scope = fixture.Services.CreateAsyncScope();
        return await scope.ServiceProvider.GetRequiredService<ProfilesDbContext>().Profiles
            .SingleOrDefaultAsync(profile => profile.AccountId == account.Id);
    }

    private sealed class FailingProfileStore : IProfileStore
    {
        public Guid AccountId { get; private set; }

        public Task CreateAsync(Guid accountId, string firstName, string lastName)
        {
            AccountId = accountId;
            throw new InvalidOperationException("The profile could not be saved.");
        }
    }

    private static async Task AssertTaken(string code, HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(code, (await Problem(response)).GetProperty("code").GetString());
    }

    private static async Task<JsonElement> Problem(HttpResponseMessage response)
    {
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        return await Json(response);
    }

    private static Task<JsonElement> Json(HttpResponseMessage response) =>
        response.Content.ReadFromJsonAsync<JsonElement>();
}
