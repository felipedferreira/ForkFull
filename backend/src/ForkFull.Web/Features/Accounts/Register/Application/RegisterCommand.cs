using Mediator;

namespace ForkFull.Web.Features.Accounts.Register.Application;

// A class, not a record: a record's ToString() would print the password.
internal sealed class RegisterCommand(
    string? firstName, string? lastName, string? email, string? username, string? password) : ICommand<RegisterResult>
{
    public string? FirstName { get; } = firstName;

    public string? LastName { get; } = lastName;

    public string? Email { get; } = email;

    public string? Username { get; } = username;

    public string? Password { get; } = password;
}
