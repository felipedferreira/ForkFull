namespace ForkFull.Web.Features.Accounts.Register.Application;

internal abstract record RegisterResult
{
    private RegisterResult()
    {
    }

    public sealed record Created(Guid Id, string Username) : RegisterResult;

    // The messages for each invalid field, by field name.
    public sealed record Invalid(IReadOnlyDictionary<string, string[]> Errors) : RegisterResult;

    public sealed record EmailTaken : RegisterResult;

    public sealed record UsernameTaken : RegisterResult;
}
