namespace ForkFull.Accounts.Contracts;

// How the rest of the app reaches accounts. Identity and the database stay inside ForkFull.Accounts.
public interface IAccountStore
{
    // What is wrong with the password, one message per broken rule. Empty when it is acceptable.
    Task<IReadOnlyList<string>> CheckPasswordAsync(string password);

    // Check the input first: this throws on anything invalid other than a taken email or username.
    Task<CreateAccountResult> CreateAsync(string email, string username, string password);
}
