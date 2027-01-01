using ForkFull.Accounts.Contracts;
using ForkFull.Profiles.Contracts;
using ForkFull.Web.Features.Accounts.Register.Application;
using Microsoft.Extensions.Logging.Abstractions;

namespace ForkFull.Unit.Tests.Accounts.Register;

public class RegisterHandlerTests
{
    private readonly FakeAccountStore _accounts = new();

    private readonly FakeProfileStore _profiles = new();

    [Fact]
    public async Task A_valid_registration_creates_an_account_and_its_profile()
    {
        var result = await Register(" Cook@Example.com ", "cook.one", "a password", " Ana ", " Ribeiro ");

        Assert.Equal(new RegisterResult.Created(FakeAccountStore.Id, "cook.one"), result);
        Assert.Equal([("cook@example.com", "cook.one", "a password")], _accounts.Requests);
        Assert.Equal([(FakeAccountStore.Id, "Ana", "Ribeiro")], _profiles.Requests);
    }

    [Fact]
    public async Task Every_problem_is_reported_and_nothing_is_created()
    {
        _accounts.PasswordProblems = ["Too short.", "No digit."];

        var invalid = Assert.IsType<RegisterResult.Invalid>(await Register("cook", "admin", "bad", " ", new string('a', 51)));

        Assert.Equal(["email", "firstName", "lastName", "password", "username"], invalid.Errors.Keys.Order());
        Assert.Equal(["Enter your first name."], invalid.Errors["firstName"]);
        Assert.Equal(["Use 50 characters or fewer."], invalid.Errors["lastName"]);
        Assert.Equal(["Too short.", "No digit."], invalid.Errors["password"]);
        Assert.Empty(_accounts.Requests);
        Assert.Empty(_profiles.Requests);
    }

    [Fact]
    public async Task A_bad_password_alone_creates_nothing()
    {
        _accounts.PasswordProblems = ["Too short."];

        var invalid = Assert.IsType<RegisterResult.Invalid>(await Register("cook@example.com", "cook.one", "bad"));

        Assert.Equal(["password"], invalid.Errors.Keys);
        Assert.Empty(_accounts.Requests);
        Assert.Empty(_profiles.Requests);
    }

    [Fact]
    public async Task Missing_values_are_checked_as_empty()
    {
        var invalid = Assert.IsType<RegisterResult.Invalid>(await Register(null, null, null, null, null));

        Assert.Equal(["email", "firstName", "lastName", "username"], invalid.Errors.Keys.Order());
        Assert.Equal(["Enter your last name."], invalid.Errors["lastName"]);
        Assert.Equal("", _accounts.CheckedPassword);
    }

    [Fact]
    public async Task A_taken_email_is_passed_on()
    {
        _accounts.Answer = new CreateAccountResult.EmailTaken();

        Assert.IsType<RegisterResult.EmailTaken>(await Register("cook@example.com", "cook.one", "a password"));
        Assert.Empty(_profiles.Requests);
    }

    [Fact]
    public async Task A_taken_username_is_passed_on()
    {
        _accounts.Answer = new CreateAccountResult.UsernameTaken();

        Assert.IsType<RegisterResult.UsernameTaken>(await Register("cook@example.com", "cook.one", "a password"));
        Assert.Empty(_profiles.Requests);
    }

    [Fact]
    public void The_command_does_not_print_its_password() =>
        Assert.DoesNotContain("secret", new RegisterCommand("Ana", "Ribeiro", "cook@example.com", "cook.one", "secret").ToString());

    private async Task<RegisterResult> Register(
        string? email, string? username, string? password, string? firstName = "Ana", string? lastName = "Ribeiro") =>
        await new RegisterHandler(_accounts, _profiles, NullLogger<RegisterHandler>.Instance)
            .Handle(new RegisterCommand(firstName, lastName, email, username, password), CancellationToken.None);

    private sealed class FakeAccountStore : IAccountStore
    {
        public static readonly Guid Id = Guid.NewGuid();

        public IReadOnlyList<string> PasswordProblems { get; set; } = [];

        public CreateAccountResult Answer { get; set; } = new CreateAccountResult.Created(Id);

        public string? CheckedPassword { get; private set; }

        public List<(string Email, string Username, string Password)> Requests { get; } = [];

        public Task<IReadOnlyList<string>> CheckPasswordAsync(string password)
        {
            CheckedPassword = password;
            return Task.FromResult(PasswordProblems);
        }

        public Task<CreateAccountResult> CreateAsync(string email, string username, string password)
        {
            Requests.Add((email, username, password));
            return Task.FromResult(Answer);
        }
    }

    private sealed class FakeProfileStore : IProfileStore
    {
        public List<(Guid AccountId, string FirstName, string LastName)> Requests { get; } = [];

        public Task CreateAsync(Guid accountId, string firstName, string lastName)
        {
            Requests.Add((accountId, firstName, lastName));
            return Task.CompletedTask;
        }
    }
}
