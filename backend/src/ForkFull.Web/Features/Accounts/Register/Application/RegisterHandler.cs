using ForkFull.Accounts.Contracts;
using Mediator;

namespace ForkFull.Web.Features.Accounts.Register.Application;

internal sealed partial class RegisterHandler(IAccountStore accounts, ILogger<RegisterHandler> logger)
    : ICommandHandler<RegisterCommand, RegisterResult>
{
    public async ValueTask<RegisterResult> Handle(RegisterCommand command, CancellationToken cancellationToken)
    {
        var email = RegisterRules.NormalizeEmail(command.Email);
        var username = command.Username ?? "";
        var password = command.Password ?? "";

        var errors = await FindErrors(email, username, password);
        if (errors.Count > 0)
        {
            return new RegisterResult.Invalid(errors);
        }

        switch (await accounts.CreateAsync(email, username, password))
        {
            case CreateAccountResult.Created created:
                LogRegistered(created.Id);
                return new RegisterResult.Created(created.Id, username);
            case CreateAccountResult.EmailTaken:
                return new RegisterResult.EmailTaken();
            case CreateAccountResult.UsernameTaken:
                return new RegisterResult.UsernameTaken();
            case var other:
                throw new InvalidOperationException($"Unexpected result: {other.GetType().Name}.");
        }
    }

    // Every problem at once, so the user can fix them in one go.
    private async Task<Dictionary<string, string[]>> FindErrors(string email, string username, string password)
    {
        var errors = new Dictionary<string, string[]>();

        if (RegisterRules.EmailProblem(email) is { } emailProblem)
        {
            errors["email"] = [emailProblem];
        }

        if (RegisterRules.UsernameProblem(username) is { } usernameProblem)
        {
            errors["username"] = [usernameProblem];
        }

        var passwordProblems = await accounts.CheckPasswordAsync(password);
        if (passwordProblems.Count > 0)
        {
            errors["password"] = [.. passwordProblems];
        }

        return errors;
    }

    // The id only. Never log the email or password.
    [LoggerMessage(LogLevel.Information, "Account {AccountId} registered.")]
    private partial void LogRegistered(Guid accountId);
}
