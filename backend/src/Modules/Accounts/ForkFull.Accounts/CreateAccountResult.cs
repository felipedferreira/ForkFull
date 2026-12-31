namespace ForkFull.Accounts;

public abstract record CreateAccountResult
{
    private CreateAccountResult()
    {
    }

    public sealed record Created(Guid Id) : CreateAccountResult;

    public sealed record EmailTaken : CreateAccountResult;

    public sealed record UsernameTaken : CreateAccountResult;
}
