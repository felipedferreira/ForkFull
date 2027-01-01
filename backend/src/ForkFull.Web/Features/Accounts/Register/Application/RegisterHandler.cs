using System.Transactions;
using ForkFull.Accounts.Contracts;
using ForkFull.Profiles.Contracts;
using Mediator;

namespace ForkFull.Web.Features.Accounts.Register.Application;

internal sealed partial class RegisterHandler(
    IAccountStore accounts, IProfileStore profiles, ILogger<RegisterHandler> logger)
    : ICommandHandler<RegisterCommand, RegisterResult>
{
    public async ValueTask<RegisterResult> Handle(RegisterCommand command, CancellationToken cancellationToken)
    {
        var firstName = RegisterRules.NormalizeName(command.FirstName);
        var lastName = RegisterRules.NormalizeName(command.LastName);
        var email = RegisterRules.NormalizeEmail(command.Email);
        var username = command.Username ?? "";
        var password = command.Password ?? "";

        var errors = await FindErrors(firstName, lastName, email, username, password);
        if (errors.Count > 0)
        {
            return new RegisterResult.Invalid(errors);
        }

        switch (await Save(firstName, lastName, email, username, password))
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

    // Both or neither: without Complete, such as when the profile fails, the account is undone too.
    private async Task<CreateAccountResult> Save(
        string firstName, string lastName, string email, string username, string password)
    {
        // Works across modules while they share one database and connection string.
        using var transaction = new TransactionScope(
            TransactionScopeOption.Required,
            // PostgreSQL's usual level. The default here is Serializable.
            new TransactionOptions { IsolationLevel = IsolationLevel.ReadCommitted },
            TransactionScopeAsyncFlowOption.Enabled);

        var result = await accounts.CreateAsync(email, username, password);
        if (result is CreateAccountResult.Created created)
        {
            await profiles.CreateAsync(created.Id, firstName, lastName);
            transaction.Complete();
        }

        return result;
    }

    // Every problem at once, so the user can fix them in one go.
    private async Task<Dictionary<string, string[]>> FindErrors(
        string firstName, string lastName, string email, string username, string password)
    {
        var errors = new Dictionary<string, string[]>();

        if (RegisterRules.NameProblem(firstName, "first name") is { } firstNameProblem)
        {
            errors["firstName"] = [firstNameProblem];
        }

        if (RegisterRules.NameProblem(lastName, "last name") is { } lastNameProblem)
        {
            errors["lastName"] = [lastNameProblem];
        }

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

    // The id only. Never log the names, email or password.
    [LoggerMessage(LogLevel.Information, "Account {AccountId} registered.")]
    private partial void LogRegistered(Guid accountId);
}
